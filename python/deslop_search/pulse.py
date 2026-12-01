from __future__ import annotations

import math
import re

from .classifier import SlopClassifier
from .dorks import sanitize_raw_query
from .models import (
    EvidenceGradeInput,
    Last30DaysPulseOptions,
    Last30DaysPulsePlan,
    OntologicalClaimType,
    PulseSourceName,
    PulseTriageReport,
    RawPulseItem,
    TriagedPulseItem,
)
from .multipolar import grade_evidence_claim

ZERO_KEY_PULSE_SOURCES: tuple[PulseSourceName, ...] = (
    "reddit",
    "hn",
    "polymarket",
    "youtube",
    "github",
    "bluesky",
    "arxiv",
    "techmeme",
    "devto",
    "v2ex",
    "juejin",
    "web",
)

OPTIONAL_BYOK_PULSE_SOURCES: tuple[PulseSourceName, ...] = (
    "x",
    "tiktok",
    "instagram",
    "linkedin",
    "xiaohongshu",
)

DEFAULT_PULSE_SOURCES: tuple[PulseSourceName, ...] = (
    "reddit",
    "hn",
    "polymarket",
    "youtube",
    "github",
    "bluesky",
    "web",
)

_ALL_VALID_SOURCES = frozenset((*ZERO_KEY_PULSE_SOURCES, *OPTIONAL_BYOK_PULSE_SOURCES))
_ZERO_KEY_SET = frozenset(ZERO_KEY_PULSE_SOURCES)
_OFFICIAL_PLATFORMS = frozenset({"arxiv", "github", "uspto", "sec", "gov"})
_PREDICTION_MARKET_PLATFORMS = frozenset({"polymarket"})
_COMPARATIVE_RE = re.compile(r"^(.+?)\s+(?:vs\.?|versus)\s+(.+)$", re.IGNORECASE)


def _resolve_sources(
    requested: tuple[PulseSourceName, ...] | list[PulseSourceName]
) -> list[PulseSourceName]:
    if not requested:
        return list(DEFAULT_PULSE_SOURCES)
    resolved: list[PulseSourceName] = []
    seen: set[str] = set()
    for raw in requested:
        norm = str(raw).strip().lower()
        if norm not in _ALL_VALID_SOURCES:
            raise ValueError(f'Unknown last30days pulse source: "{raw}".')
        if norm not in seen:
            seen.add(norm)
            resolved.append(norm)  # type: ignore[arg-type]
    return resolved


def build_last30days_pulse_plan(
    raw_topic: str, options: Last30DaysPulseOptions | None = None
) -> Last30DaysPulsePlan:
    """Build a deterministic, privacy-safe Layer 9 / Mode 12 last30days v4.8.1 execution plan."""
    topic = sanitize_raw_query(raw_topic)
    if not topic:
        raise ValueError("Topic must not be empty or whitespace-only.")

    opts = options or Last30DaysPulseOptions()
    raw_days = opts.days
    days = min(max(int(raw_days), 1), 365) if raw_days > 0 else 30
    sources = _resolve_sources(opts.sources)
    zero_key_sources = [s for s in sources if s in _ZERO_KEY_SET]
    optional_byok_sources = [s for s in sources if s not in _ZERO_KEY_SET]

    is_comparative = False
    comparative_entities: tuple[str, str] | None = None
    match = _COMPARATIVE_RE.match(topic)
    if match is not None:
        left = match.group(1).strip()
        right = match.group(2).strip()
        if left and right:
            is_comparative = True
            comparative_entities = (left, right)

    cli_args: list[str] = [
        topic,
        "--days",
        str(days),
        "--emit",
        opts.emit,
        "--search",
        ",".join(sources),
    ]
    if opts.depth == "quick":
        cli_args.append("--quick")
    elif opts.depth == "deep":
        cli_args.append("--deep")

    if not opts.allow_browser_cookies:
        cli_args.append("--no-browser-cookies")

    if opts.clean_room:
        cli_args.append("--no-research-persistence")

    if opts.hiring_signals:
        cli_args.append("--hiring-signals")

    if opts.competitors:
        cli_args.append("--competitors")

    if opts.store and not opts.clean_room:
        cli_args.append("--store")

    if opts.subreddits:
        clean_subs = [re.sub(r"^r/", "", s.strip(), flags=re.IGNORECASE) for s in opts.subreddits if s.strip()]
        if clean_subs:
            cli_args.extend(["--subreddits", ",".join(clean_subs)])

    return Last30DaysPulsePlan(
        protocol_version="2.4.0",
        upstream_engine="last30days-v4.8.1",
        topic=topic,
        days=days,
        depth=opts.depth,
        is_comparative=is_comparative,
        comparative_entities=comparative_entities,
        clean_room_isolation=opts.clean_room,
        sources=sources,
        zero_key_sources=zero_key_sources,
        optional_byok_sources=optional_byok_sources,
        cli_args=cli_args,
        epistemic_rules=[
            "Social/community posts (Reddit, X, HN, YouTube, Bluesky, TikTok, Instagram) are tagged RELATO and capped at Grade C unless corroborated by primary FATO.",
            "Polymarket odds represent market-implied probabilities (FATO signal), never deterministic proof of outcome.",
            "Official repos, papers (arXiv/GitHub), and primary filings are preserved against heuristic slop false positives.",
            "Browser cookie extraction is disabled by default (--no-browser-cookies).",
        ],
    )


def triage_pulse_items(
    items: list[RawPulseItem],
    max_slop_score: float = 0.59,
    drop_suspicious: bool = False,
    classifier: SlopClassifier | None = None,
) -> PulseTriageReport:
    """Triage raw last30days social/community/market items through SlopClassifier and Grade A-D rules."""
    clf = classifier or SlopClassifier()
    kept: list[TriagedPulseItem] = []
    discarded: list[TriagedPulseItem] = []
    slop_filtered = 0
    platforms_seen: set[str] = set()
    has_prediction_market = False

    for item in items:
        platform_norm = item.platform.strip().lower() or "web"
        classification = clf.classify(text=item.text, title=item.title, url=item.url)
        is_prediction = platform_norm in _PREDICTION_MARKET_PLATFORMS
        is_primary = (
            item.is_official_or_primary
            or platform_norm in _OFFICIAL_PLATFORMS
            or is_prediction
        )

        ontological_type: OntologicalClaimType = "FATO" if is_primary else "RELATO"
        grade_res = grade_evidence_claim(
            EvidenceGradeInput(
                ontological_type=ontological_type,
                independent_origins=1,
                entailment_checked=True,
                primary_source_backed=is_primary,
                marketing_or_rumor=(not is_primary)
                and (classification.blocked_domain or classification.verdict == "SLOP"),
            )
        )

        engagement_signal = max(0, item.upvotes) + max(0, item.comments) * 2 + (max(0, item.views) // 500)
        engagement_boost = min(0.25, math.log10(1 + engagement_signal) * 0.08)
        primary_boost = 0.12 if is_primary else 0.0
        community_boost = 0.08 if classification.trusted_community_domain else 0.0
        rank_score = round(
            max(0.0, min(1.0, 1.0 - classification.score + engagement_boost + primary_boost + community_boost)),
            3,
        )

        triaged = TriagedPulseItem(
            platform=platform_norm,
            title=item.title,
            url=item.url,
            text=item.text,
            published_at=item.published_at,
            upvotes=item.upvotes,
            comments=item.comments,
            views=item.views,
            probability=item.probability,
            is_official_or_primary=item.is_official_or_primary,
            classification=classification,
            ontological_type=ontological_type,
            evidence_grade=grade_res.grade,
            downgrade_reasons=grade_res.downgrade_reasons,
            rank_score=rank_score,
        )

        is_slop_or_blocked = (
            classification.blocked_domain
            or classification.verdict == "SLOP"
            or classification.score > max_slop_score
            or (drop_suspicious and classification.verdict == "SUSPICIOUS")
        )

        if is_slop_or_blocked and not is_primary:
            slop_filtered += 1
            discarded.append(triaged)
        else:
            kept.append(triaged)
            platforms_seen.add(platform_norm)
            if is_prediction:
                has_prediction_market = True

    kept.sort(key=lambda r: r.rank_score, reverse=True)
    platforms_covered = sorted(platforms_seen)
    return PulseTriageReport(
        kept=kept,
        discarded=discarded,
        stats={
            "total": len(items),
            "keptCount": len(kept),
            "discardedCount": len(discarded),
            "slopFilteredCount": slop_filtered,
            "platformsCovered": platforms_covered,
            "platformDiversityCount": len(platforms_covered),
            "hasPredictionMarketSignal": has_prediction_market,
        },
    )


def format_pulse_plan_terminal(plan: Last30DaysPulsePlan) -> str:
    comp_str = (
        f"YES ({plan.comparative_entities[0]} vs {plan.comparative_entities[1]})"
        if plan.is_comparative and plan.comparative_entities
        else "NO"
    )
    lines = [
        f"=== ULTIMATE RESEARCH v{plan.protocol_version} | LAYER 9: LAST30DAYS REAL-TIME PULSE ({plan.upstream_engine}) ===",
        f"Topic          : {plan.topic}",
        f"Window / Depth : Last {plan.days} days | depth={plan.depth}",
        f"Comparative    : {comp_str}",
        f"Clean-Room     : {'ACTIVE (--no-research-persistence)' if plan.clean_room_isolation else 'OFF'}",
        f"Zero-Key Pool  : {', '.join(plan.zero_key_sources) or '(none)'}",
        f"Optional BYOK  : {', '.join(plan.optional_byok_sources) or '(none)'}",
        f"Engine Command : python engines/last30days/scripts/last30days.py {' '.join(plan.cli_args)}",
        "",
        "--- EPISTEMIC GUARDRAILS ---",
    ]
    for rule in plan.epistemic_rules:
        lines.append(f"  * {rule}")
    return "\n".join(lines)
