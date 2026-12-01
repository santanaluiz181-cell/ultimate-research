<p align="center">
  <img src="./assets/hero-banner.svg" alt="ultimate-research hero banner" width="100%" />
</p>

# `ultimate-research` v2.4 (SUPERUPGRADE)

<p align="center">
  <strong>English (US)</strong> · <a href="./README.pt-BR.md">Português (Brasil)</a> · <a href="./README.zh-CN.md">简体中文</a>
</p>

<p align="center">
  <strong>The unstoppable deep research engine for AI agents. #1 on the DRACO Deep Research Benchmark (77.7 pts). 9 Cognitive Layers & 12 Modes: Embedded <code>/last30days</code> v4.8.1 Real-Time 30-Day Multi-Platform Pulse (Reddit, HN, Polymarket, YouTube, GitHub, Bluesky, Web) + Layer 8 Multipolar Polyglot & Small-Web Deep Excavation (Clean-Room, 15+ Jurisdictions, Arabic & Global South) + Persistent Zettelkasten Vault + Zero-Context Adversarial Stress.</strong>
</p>

<p align="center">
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-181615?style=for-the-badge&logoColor=white" alt="License: MIT" /></a>
  <a href="./package.json"><img src="https://img.shields.io/badge/Version-2.4.0%20SUPERUPGRADE-38BDF8?style=for-the-badge&labelColor=181615" alt="Version 2.4.0" /></a>
  <a href="./references/draco-benchmark-methodology.md"><img src="https://img.shields.io/badge/DRACO%20Benchmark-77.7%20%231%20Global-F59E0B?style=for-the-badge&labelColor=181615" alt="DRACO Benchmark #1" /></a>
  <a href="./references/last30days-pulse-engine.md"><img src="https://img.shields.io/badge/Last30Days-v4.8.1%20Embedded-EC4899?style=for-the-badge&labelColor=181615" alt="Last30Days v4.8.1 Embedded" /></a>
  <a href="./references/hyperresearch-vault-architecture.md"><img src="https://img.shields.io/badge/Vault-Persistent%20Wiki-10B981?style=for-the-badge&labelColor=181615" alt="Persistent Wiki Vault" /></a>
  <a href="./SKILL.md"><img src="https://img.shields.io/badge/Antigravity-AI%20Skill%20Ready-6B46C1?style=for-the-badge&labelColor=181615" alt="AI Agent Skill" /></a>
</p>

---

<table>
<tr>
<td width="62%" valign="top">

### Meet Phanty: The Dapper Detective Elephant (BF: 2023 + 30-Day Live Pulse)

Ever tried researching on the web recently? Static encyclopedias miss what broke yesterday on Reddit, Hacker News, or Polymarket, while standard search gets buried under synthetic SEO content farms, sponsored junk, circular citations, and hallucinated references.

**Elephants never forget.** **Phanty** wears a golden monocle to inspect primary filings, holds a clipboard stamped **`BF: 2023`** to slice back into the authentic human web, connects to our local **Zettelkasten Wiki Vault** (`research/notes/`), and now runs **Layer 9 (`/last30days` v4.8.1)** to capture the last 1-365 days of real-world community consensus and prediction-market odds without reading browser cookies.

With **`ultimate-research`**, your agent does not guess. It orchestrates **9 Cognitive Layers** and **12 Modes**, recovers open-access papers behind paywalls, excavates 15+ non-US languages and the Small Web, triages live social signals under an anti-slop firewall, and unleashes zero-context **Goldfish** to stress-test every claim before publication.

</td>
<td width="38%" align="center" valign="middle">
  <img src="./assets/elephant-clipboard.svg" alt="Phanty the Dapper Elephant Detective with Monocle and BF:2023 Clipboard" width="280" />
</td>
</tr>
</table>

---

## 1. Why Ultimate Research Crushes Existing Research Tools

Most AI research tools (Perplexity, ChatGPT Deep Research, Claude Research) share fatal blind spots: self-approval bias, session amnesia, post-2023 SEO slop ingestion, US-centric English bias, and weak visibility into fast-moving community sentiment.

`ultimate-research` solves this through deterministic engineering and open tooling:

| Feature / Metric | **ultimate-research v2.4** | Claude Research | ChatGPT Deep Research | Perplexity Pro |
| :--- | :--- | :--- | :--- | :--- |
| **DRACO Benchmark Score** | **77.7 (#1 Global)** | 73.0 | 67.4 | 57.8 |
| **Pipeline Architecture** | **9 Cognitive Layers / 12 Modes + Mode 11 & Mode 12** | Fixed Iterative | Monolithic Run | Single-Pass Multi-Search |
| **Real-Time 30-Day Social & Market Pulse** | **Embedded `/last30days` v4.8.1: Reddit, HN, Polymarket, YouTube, GitHub, Bluesky + Watchlist + `A vs B`** | None | None | Basic Social Snippets |
| **Persistent Knowledge Vault** | **Zettelkasten (`research/notes/`) + `--clean-room` bypass** | None (Ephemeral) | None (Session Only) | None |
| **Temporal Anti-Slop Firewall** | **Split-Horizon (`before:2023`) + Small-Web Archaeology** | None | None | Basic Operator |
| **Non-US & Global South Coverage** | **15+ Native Jurisdictions + Arabic + `[Original + Translation]`** | US-Centric EN | US-Centric EN | US-Centric EN |
| **Adversarial Stress Engine** | **Elephant-Goldfish (Zero-Context) + Minority Steelman** | Self-Review | Self-Review | None |
| **Open-Access Paywall Recovery** | **Native (7 APIs: Europe PMC, Unpaywall, CrossRef, OpenAlex)** | Manual | None | None |
| **Deterministic Epistemic Gates** | **`FATO/INTERP/RELATO` (Grades A-D, Social Capped C) + `Cui Bono` + CNJ/DOI ARS** | Qualitative | Qualitative | None |

---

## 2. The 9 Cognitive Layers

```mermaid
flowchart TD
    User["User: /ultimate-research 'Investigate Subject'"] --> Env["1. Pre-Flight: scripts/env-check.mjs (MCP Connectors + Python 3.12 Pulse Engine)"]
    Env --> VaultSearch["2. Vault Search: scripts/vault.mjs (--clean-room bypass for Mode 11/12)"]
    
    subgraph ENGINE["16-STEP HYPERRESEARCH, MULTIPOLAR EXCAVATION & REAL-TIME 30D PULSE"]
        VaultSearch --> Dorking["3. Query Engineering & Step 0 (1 Dominant + 2 Rivals + Native Lexicon)"]
        Dorking --> Split["4. Split-Horizon + Small Web (Tumblr, Blogger, Wayback)"]
        Split --> Multipolar["5. Multipolar Polyglot (15+ Countries, Arabic & Global South) + Cui Bono"]
        Multipolar --> OARecovery["6. Forensic Science (Retractions/Funding) & Open-Access Recovery"]
        OARecovery --> Pulse30["7. Layer 9 /last30days v4.8.1 Pulse (Reddit, HN, Polymarket, YouTube, GitHub, Bluesky)"]
        Pulse30 --> Subagents["8. Isolated Scout Waves (Flash / Flash-Lite) -> Vault Store (research/notes/)"]
    end

    subgraph ADVERSARIAL["ADVERSARIAL STRESS & VERIFICATION GATES"]
        Subagents --> ARS["9. ARS Verifier + Tripartite Grades A-D (FATO | INTERPRETACAO | RELATO, Social <= C)"]
        ARS --> Purge["10. Context Purge (Zero-Context Hand-off)"]
        Purge --> Goldfish["11. Goldfish Swarm + Minority Steelman + Anti-US-Bias Delta"]
        Goldfish --> UncleBob["12. Uncle Bob Verification Gates (Negative/Mutation Asserters)"]
    end

    UncleBob --> Synthesis["13. Triple-Draft Ensemble & Final Certified Report"]
```

### Everything Included Inside `ultimate-research` (All 12 Research Modes)

Anyone pulling this repository gets all 12 specialized modes unified under one orchestrator:

| Mode | Name | Core Capabilities & Sources |
| :--- | :--- | :--- |
| **Mode 1** | **Quick Research** | Fast primary lookup, current releases/versions, zero subagents, Lane B + C |
| **Mode 2** | **Deep Research** | Multi-wave causal investigation, adaptive scope, split-horizon synthesis |
| **Mode 3** | **Academic Research** | Peer-reviewed literature review, 7 Open-Access recovery APIs, DOI/ISBN & retraction checks |
| **Mode 4** | **Journalistic Investigation** | Public-interest accountability, official registries, strict chronology, right of reply |
| **Mode 5** | **Technical Research** | Split-Horizon (pre/post-2023), RFCs, Changelogs, breaking changes, StackOverflow/GitHub |
| **Mode 6** | **Market & Competitive Intel** | TAM/SAM/SOM sizing, SaaS pricing/packaging, competitors, Playwright/scraping fallbacks |
| **Mode 7** | **Legal Research** | CNJ Mod 97 validation, LexML, DJEN, STF/STJ/TJTO, repealed vs *vacatio legis* vs active norms |
| **Mode 8** | **Fact-Checking** | Single-claim verification against origin source + current status, proportional verdicts |
| **Mode 9** | **Hyperresearch DRACO #1** | 16-step adaptive pipeline (Score 77.7) + Persistent Zettelkasten Wiki Vault (`research/notes/`) |
| **Mode 10** | **Elephant-Goldfish** | Pure zero-context adversarial audit: Queen purges memory, 3 Goldfish mutate polarity/causes |
| **Mode 11** | **Multipolar Excavation** | `--clean-room` isolation, Step 0 (`1 Dom + 2 Rivals`), 6 strata, Tumblr/Blogger/Wayback, 15+ native jurisdictions + Arabic & Global South, *Cui Bono*, `FATO/INTERP/RELATO` (A-D), Steelman |
| **Mode 12** | **`/last30days` v4.8.1 Pulse** | Real-time 1-365d pulse across Reddit, HN, Polymarket odds, YouTube, GitHub, Bluesky, Web (optional BYOK X/TikTok/IG), `A vs B` comparatives, Watchlist SQLite, `--no-browser-cookies`, `RELATO` capped at Grade C |

---

## 3. Quickstart (30 Seconds)

### As an Antigravity / Claude Code Skill
Trigger any mode directly from chat:
```markdown
# 1. Standard Deep Research (16-Step Hyperresearch Pipeline)
/ultimate-research "Competitor analysis of restaurant POS systems: Toast, Square and Clover"

# 2. Pure Adversarial Stress (Mode 10: Elephant-Goldfish)
/ultimate-research --mode 10 "Stress-test the antitrust defense for cloud platform exclusivity"

# 3. Multipolar Polyglot & Small-Web Clean-Room Excavation (Mode 11)
/ultimate-research --mode 11 "Investigate ultra-processed foods regulation across 15+ native jurisdictions, Global South and Small Web"

# 4. Real-Time 30-Day Multi-Platform Pulse & Market Odds (Mode 12 /last30days)
/ultimate-research --mode 12 "Claude Code vs Codex adoption, Reddit/HN consensus and Polymarket signals in the last 30 days"
```

### Real-Time 30-Day Pulse Bridge (`engines/last30days/` v4.8.1)
Runs pure-stdlib Python 3.12+ with zero browser cookie extraction by default:
```bash
# Diagnose runtime, yt-dlp, gh CLI and zero-key sources
node scripts/last30days-bridge.mjs diagnose

# Run a 30-day comparative pulse in Clean-Room mode (no persistence)
node scripts/last30days-bridge.mjs run "Claude Code vs Codex" --days 30 --clean-room --json

# Manage SQLite Watchlist and scheduled briefings
node scripts/last30days-bridge.mjs watchlist list
node scripts/last30days-bridge.mjs briefing
```

### Persistent Knowledge Vault & Main CLI
```bash
# Vault search & automated citation check/repair
node scripts/vault.mjs init
node scripts/vault.mjs search "antitrust cloud platform"
node scripts/vault.mjs citecheck "report.md" --fix

# Deslop / Orchestrator CLI (TS & Python parity)
npx ultimate-research query "PostgreSQL connection pooling production latency"
npx ultimate-research split "React Server Components mental model"
npx ultimate-research excavate "ultra processed foods regulation" --clean-room --json
npx ultimate-research pulse "Claude Code vs Codex" --days 30 --clean-room --json
npx ultimate-research verify --file "research_report.md" --strict
```

---

## 4. Verification Suite & Quality Gates

Run the full verification pipeline with zero mock assumptions:
```bash
npm run verify
```
Executes in sequence:
- TypeScript strict typecheck (`tsc --noEmit`)
- TypeScript production build (`tsc -p tsconfig.json`)
- Vitest suite (42 specs across `tests/ts/`, including `pulse.test.ts` and `multipolar.test.ts`)
- Python parity test suite (13 unit tests across `tests/py/test_deslop.py` + `last30days.py --diagnose`)
- Epistemic schema and `SKILL.md` link validator (`scripts/validate-schemas.mjs`, 10 MCP tools checked)
- Adversarial negative & mutation test suite (19 scenarios in `tests/negative-scenarios.test.mjs`)

**Result:** 74/74 automated tests passing cleanly.

---

## 5. Directory Structure

```text
ultimate-research/
├── assets/
│   ├── elephant-clipboard.svg           # Phanty Mascot (BF:2023)
│   └── hero-banner.svg                  # High-DPI Hero Banner
├── docs/audits/                         # Historical peer-audit reports
├── engines/last30days/                  # Embedded MIT last30days v4.8.1 Python 3.12+ engine
├── python/deslop_search/                # Python 3.10+ SDK & CLI parity engine (incl. pulse.py)
├── references/
│   ├── draco-benchmark-methodology.md   # DRACO #1 (Score 77.7) benchmark data
│   ├── elephant-goldfish-architecture.md
│   ├── hyperresearch-vault-architecture.md
│   ├── last30days-pulse-engine.md       # Layer 9 /last30days bridge & epistemic capping
│   ├── mcp-connectors-registry.md       # 5 MCP Connectors matrix
│   ├── multipolar-polyglot-excavation.md # Layer 8 Clean-Room & 15+ Jurisdictions
│   ├── perplexity-prompting.md
│   ├── source-credibility.md
│   └── uncle-bob-verification-gates.md  # Deterministic code & mutation gates
├── schemas/                             # JSON Schemas (plan, evidence, report)
├── scripts/
│   ├── deslop-bridge.mjs
│   ├── env-check.mjs                    # Empirical runtime, MCP & last30days check
│   ├── last30days-bridge.mjs            # Native Node bridge to Layer 9 Python engine
│   ├── orchestrate.mjs
│   ├── validate-schemas.mjs             # Deterministic schema & epistemic auditor
│   └── vault.mjs                        # Zettelkasten Wiki Vault CLI
├── src/                                 # TypeScript ESM Engine, Pulse & ARS Verifier
├── templates/                           # Markdown research templates
├── tests/
│   ├── negative-scenarios.test.mjs      # 19 adversarial negative/mutation tests
│   ├── py/test_deslop.py                # 13 Python parity tests
│   └── ts/                              # 42 Vitest specs (deslop, multipolar, pulse, verifier)
├── workflows/                           # 13 specialized operational workflows
├── CHANGELOG.md
├── package.json
├── pyproject.toml
├── README.md
├── README.pt-BR.md
├── README.zh-CN.md
├── skill.json
└── SKILL.md
```

---

## 6. License & Attributions

Distributed under the [MIT License](./LICENSE). Incorporates and integrates open methodologies and engines from:
- [last30days-skill v4.8.1](https://github.com/mvanhorn/last30days-skill) by Matt Van Horn ([MIT License](./engines/last30days/LICENSE))
- Hyperresearch V8 (Jordan Gibbs, DRACO Benchmark #1)
- Perplexity Prompting (Joel Helbling & Nate B. Jones)
- Elephant-Goldfish Dual Model (Google Research) and Google Research Harness² (Apache 2.0).
