import { SlopClassifier } from "./classifier.js";
import { sanitizeRawQuery } from "./dorks.js";
import { gradeEvidenceClaim } from "./multipolar.js";
import type {
  Last30DaysPulseOptions,
  Last30DaysPulsePlan,
  OntologicalClaimType,
  PulseDepth,
  PulseEmitFormat,
  PulseSourceName,
  PulseTriageOptions,
  PulseTriageReport,
  RawPulseItem,
  TriagedPulseItem
} from "./types.js";

export const ZERO_KEY_PULSE_SOURCES: readonly PulseSourceName[] = [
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
  "web"
];

export const OPTIONAL_BYOK_PULSE_SOURCES: readonly PulseSourceName[] = [
  "x",
  "tiktok",
  "instagram",
  "linkedin",
  "xiaohongshu"
];

export const DEFAULT_PULSE_SOURCES: readonly PulseSourceName[] = [
  "reddit",
  "hn",
  "polymarket",
  "youtube",
  "github",
  "bluesky",
  "web"
];

const ALL_VALID_SOURCES = new Set<string>([
  ...ZERO_KEY_PULSE_SOURCES,
  ...OPTIONAL_BYOK_PULSE_SOURCES
]);
const ZERO_KEY_SET = new Set<string>(ZERO_KEY_PULSE_SOURCES);
const OFFICIAL_PLATFORMS = new Set<string>(["arxiv", "github", "uspto", "sec", "gov"]);
const PREDICTION_MARKET_PLATFORMS = new Set<string>(["polymarket"]);
const COMPARATIVE_RE = /^(.+?)\s+(?:vs\.?|versus)\s+(.+)$/i;

function resolveSources(requested?: readonly PulseSourceName[]): PulseSourceName[] {
  if (requested === undefined || requested.length === 0) {
    return [...DEFAULT_PULSE_SOURCES];
  }
  const resolved: PulseSourceName[] = [];
  const seen = new Set<string>();
  for (const raw of requested) {
    const norm = String(raw).trim().toLowerCase();
    if (!ALL_VALID_SOURCES.has(norm)) {
      throw new RangeError(`Unknown last30days pulse source: "${raw}".`);
    }
    if (!seen.has(norm)) {
      seen.add(norm);
      resolved.push(norm as PulseSourceName);
    }
  }
  return resolved;
}

/**
 * Builds a deterministic, privacy-safe execution plan for Layer 9 / Mode 12 (last30days v4.8.1).
 */
export function buildLast30DaysPulsePlan(
  rawTopic: string,
  options: Last30DaysPulseOptions = {}
): Last30DaysPulsePlan {
  const topic = sanitizeRawQuery(rawTopic);
  if (topic.length === 0) {
    throw new RangeError("Topic must not be empty or whitespace-only.");
  }

  const rawDays = options.days ?? 30;
  const days =
    Number.isFinite(rawDays) && rawDays > 0 ? Math.min(Math.max(Math.round(rawDays), 1), 365) : 30;
  const depth: PulseDepth = options.depth ?? "default";
  const emit: PulseEmitFormat = options.emit ?? "compact";
  const cleanRoom = options.cleanRoom ?? false;
  const sources = resolveSources(options.sources);

  const zeroKeySources = sources.filter((s) => ZERO_KEY_SET.has(s));
  const optionalByokSources = sources.filter((s) => !ZERO_KEY_SET.has(s));

  const compMatch = topic.match(COMPARATIVE_RE);
  let isComparative = false;
  let comparativeEntities: [string, string] | undefined;
  if (compMatch !== null) {
    const left = compMatch[1]?.trim() ?? "";
    const right = compMatch[2]?.trim() ?? "";
    if (left.length > 0 && right.length > 0) {
      isComparative = true;
      comparativeEntities = [left, right];
    }
  }

  const cliArgs: string[] = [
    topic,
    "--days",
    String(days),
    "--emit",
    emit,
    "--search",
    sources.join(",")
  ];

  if (depth === "quick") {
    cliArgs.push("--quick");
  } else if (depth === "deep") {
    cliArgs.push("--deep");
  }

  if (options.allowBrowserCookies !== true) {
    cliArgs.push("--no-browser-cookies");
  }

  if (cleanRoom) {
    cliArgs.push("--no-research-persistence");
  }

  if (options.hiringSignals === true) {
    cliArgs.push("--hiring-signals");
  }

  if (options.competitors === true) {
    cliArgs.push("--competitors");
  }

  if (options.store === true && !cleanRoom) {
    cliArgs.push("--store");
  }

  if (options.subreddits !== undefined && options.subreddits.length > 0) {
    const cleanSubs = options.subreddits
      .map((s) => s.trim().replace(/^r\//i, ""))
      .filter((s) => s.length > 0);
    if (cleanSubs.length > 0) {
      cliArgs.push("--subreddits", cleanSubs.join(","));
    }
  }

  const plan: Last30DaysPulsePlan = {
    protocolVersion: "2.4.0",
    upstreamEngine: "last30days-v4.8.1",
    topic,
    days,
    depth,
    isComparative,
    cleanRoomIsolation: cleanRoom,
    sources,
    zeroKeySources,
    optionalByokSources,
    cliArgs,
    epistemicRules: [
      "Social/community posts (Reddit, X, HN, YouTube, Bluesky, TikTok, Instagram) are tagged RELATO and capped at Grade C unless corroborated by primary FATO.",
      "Polymarket odds represent market-implied probabilities (FATO signal), never deterministic proof of outcome.",
      "Official repos, papers (arXiv/GitHub), and primary filings are preserved against heuristic slop false positives.",
      "Browser cookie extraction is disabled by default (--no-browser-cookies)."
    ]
  };

  if (comparativeEntities !== undefined) {
    plan.comparativeEntities = comparativeEntities;
  }

  return plan;
}

/**
 * Triages raw last30days social/community/market items through SlopClassifier and Layer 8/9 ontological grading.
 */
export function triagePulseItems(
  items: readonly RawPulseItem[],
  options: PulseTriageOptions = {},
  classifier = new SlopClassifier()
): PulseTriageReport {
  const maxSlopScore = options.maxSlopScore ?? 0.59;
  const kept: TriagedPulseItem[] = [];
  const discarded: TriagedPulseItem[] = [];
  let slopFilteredCount = 0;
  const platformSet = new Set<string>();
  let hasPredictionMarketSignal = false;

  for (const item of items) {
    const platformNorm = item.platform.trim().toLowerCase() || "web";
    const classification = classifier.classify({
      text: item.text,
      title: item.title,
      url: item.url
    });

    const isPredictionMarket = PREDICTION_MARKET_PLATFORMS.has(platformNorm);
    const isPrimary =
      item.isOfficialOrPrimary === true ||
      OFFICIAL_PLATFORMS.has(platformNorm) ||
      isPredictionMarket;

    const ontologicalType: OntologicalClaimType = isPrimary ? "FATO" : "RELATO";
    const gradeResult = gradeEvidenceClaim({
      ontologicalType,
      independentOrigins: 1,
      entailmentChecked: true,
      primarySourceBacked: isPrimary,
      marketingOrRumor: !isPrimary && (classification.blockedDomain || classification.verdict === "SLOP")
    });

    const engagementSignal =
      (item.upvotes ?? 0) + (item.comments ?? 0) * 2 + Math.floor((item.views ?? 0) / 500);
    const engagementBoost = Math.min(0.25, Math.log10(1 + Math.max(0, engagementSignal)) * 0.08);
    const primaryBoost = isPrimary ? 0.12 : 0;
    const communityBoost = classification.trustedCommunityDomain ? 0.08 : 0;
    const rankScore = Number(
      Math.max(
        0,
        Math.min(1, 1 - classification.score + engagementBoost + primaryBoost + communityBoost)
      ).toFixed(3)
    );

    const triaged: TriagedPulseItem = {
      ...item,
      platform: platformNorm,
      classification,
      ontologicalType,
      evidenceGrade: gradeResult.grade,
      downgradeReasons: gradeResult.downgradeReasons,
      rankScore
    };

    const isSlopOrBlocked =
      classification.blockedDomain ||
      classification.verdict === "SLOP" ||
      classification.score > maxSlopScore ||
      (options.dropSuspicious === true && classification.verdict === "SUSPICIOUS");

    if (isSlopOrBlocked && !isPrimary) {
      slopFilteredCount += 1;
      discarded.push(triaged);
    } else {
      kept.push(triaged);
      platformSet.add(platformNorm);
      if (isPredictionMarket) {
        hasPredictionMarketSignal = true;
      }
    }
  }

  kept.sort((a, b) => b.rankScore - a.rankScore);
  const platformsCovered = Array.from(platformSet).sort();

  return {
    kept,
    discarded,
    stats: {
      total: items.length,
      keptCount: kept.length,
      discardedCount: discarded.length,
      slopFilteredCount,
      platformsCovered,
      platformDiversityCount: platformsCovered.length,
      hasPredictionMarketSignal
    }
  };
}

/**
 * Renders a concise terminal summary of a Last30DaysPulsePlan.
 */
export function formatPulsePlanTerminal(plan: Last30DaysPulsePlan): string {
  const lines: string[] = [
    `=== ULTIMATE RESEARCH v${plan.protocolVersion} | LAYER 9: LAST30DAYS REAL-TIME PULSE (${plan.upstreamEngine}) ===`,
    `Topic          : ${plan.topic}`,
    `Window / Depth : Last ${plan.days} days | depth=${plan.depth}`,
    `Comparative    : ${plan.isComparative && plan.comparativeEntities ? `YES (${plan.comparativeEntities[0]} vs ${plan.comparativeEntities[1]})` : "NO"}`,
    `Clean-Room     : ${plan.cleanRoomIsolation ? "ACTIVE (--no-research-persistence)" : "OFF"}`,
    `Zero-Key Pool  : ${plan.zeroKeySources.join(", ") || "(none)"}`,
    `Optional BYOK  : ${plan.optionalByokSources.join(", ") || "(none)"}`,
    `Engine Command : python engines/last30days/scripts/last30days.py ${plan.cliArgs.join(" ")}`,
    "",
    "--- EPISTEMIC GUARDRAILS ---"
  ];
  for (const rule of plan.epistemicRules) {
    lines.push(`  * ${rule}`);
  }
  return lines.join("\n");
}
