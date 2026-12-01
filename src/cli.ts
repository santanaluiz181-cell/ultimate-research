#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { DeslopSearch } from "./pipeline.js";
import { formatMultipolarPlanTerminal } from "./multipolar.js";
import { formatPulsePlanTerminal } from "./pulse.js";
import { formatCertificateTerminal } from "./verifier.js";
import type {

  CommunityChannelName,
  CommunityProfile,
  DorkOptions,
  Last30DaysPulseOptions,
  MultipolarExcavationOptions,
  MultipolarJurisdictionCode,
  PulseDepth,
  PulseEmitFormat,
  PulseSourceName,
  RawSearchResult,
  SearchEngine,
  TemporalEra
} from "./types.js";

const HELP_TEXT = `
deslop - Clean Human-Era Search, Split-Horizon, Multipolar Excavation, Last30Days Pulse & Anti-Slop Utility

USAGE:
  deslop query "<search terms>" [--split | --split-horizon] [options]
  deslop excavate "<search terms>" [--jurisdictions DE,BR,CN,...] [--clean-room] [--no-clean-room] [--period-years <N>] [--use-case "<goal>"] [--engine <name>] [--json]
  deslop pulse "<topic>" [--days <1..365>] [--quick | --deep] [--sources reddit,hn,polymarket,...] [--clean-room] [--hiring-signals] [--competitors] [--emit compact|json|md|html|brief] [--json]
  deslop live "<search terms>" [--split | --split-horizon] [--before-year <YYYY>] [--limit <N>] [--json]
  deslop split "<search terms>" [--plan] [--before-year <YYYY>] [--limit <N>] [--json]
  deslop routes "<search terms>" [options]
  deslop classify [--text "<body|snippet>"] [--file <path>] [--title "<title>"] [--url "<url>"] [--json]
  deslop filter --file <results.json> [--max-slop <0..1>] [--json]
  deslop verify --file <path.md> [--strict] [--json]

OPTIONS:
  --strict                  Fail verification (exit code 1) on hallucinated or divergent sources
  --split, --split-horizon  Enable Dual Temporal Horizon (Lane A: Pre-2023 Canonical vs Lane B: Post-2023 Audited)
  --era <preset>            human-classic (default: after:2010 before:2023) | pre-gpt4 | archival | modern-curated | none
  --profile <name>          none (default) | all_community | discussions | qa | code | blogs | forums | small_web
  --channel <list>          Comma-separated channels: reddit,stackoverflow,github,hackernews,indie_forums,engineering_blogs,small_web
  --engine <name>           google (default, udm=14) | duckduckgo | brave | kagi | searxng | bing
  --before <date>           Custom before:YYYY or YYYY-MM-DD override
  --after <date>            Custom after:YYYY or YYYY-MM-DD override
  --exclude <domains>       Comma-separated extra domains to exclude (-site:...)
  --include <domains>       Comma-separated custom domains to target (site:...)
  --no-blocklist            Disable default inline spam domain exclusions
  --smart                   Auto-shift to modern-curated if post-2022 versions/years are detected
  --plan                    With 'deslop split', emit dual dork query plan without live HTTP calls
  --jurisdictions <list>    Comma-separated jurisdiction codes for 'deslop excavate' (DE,IT,FR,CN,JP,KR,SG,IN,MX,BR,TR,NO,DK,ARAB,GLOBAL_SOUTH)
  --clean-room              Enable Clean-Room Isolation (default for 'deslop excavate')
  --no-clean-room           Disable Clean-Room Isolation on 'deslop excavate'
  --period-years <N>        Lookback window in years for 'deslop excavate' (default: 5)
  --use-case "<goal>"       Operational use case for 'deslop excavate'
  --json                    Emit structured JSON output
  -h, --help                Show this help message
`.trim();

function splitCsv(val: string | undefined): string[] | undefined {
  if (val === undefined || val.trim().length === 0) {
    return undefined;
  }
  return val
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

async function runCli(argv: string[]): Promise<number> {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      split: { type: "boolean", default: false },
      "split-horizon": { type: "boolean", default: false },
      plan: { type: "boolean", default: false },
      era: { type: "string" },
      profile: { type: "string" },
      channel: { type: "string" },
      engine: { type: "string" },
      before: { type: "string" },
      after: { type: "string" },
      exclude: { type: "string" },
      include: { type: "string" },
      "no-blocklist": { type: "boolean", default: false },
      smart: { type: "boolean", default: false },
      text: { type: "string" },
      file: { type: "string" },
      title: { type: "string" },
      url: { type: "string" },
      "max-slop": { type: "string" },
      "before-year": { type: "string" },
      limit: { type: "string" },
      jurisdictions: { type: "string" },
      "clean-room": { type: "boolean", default: false },
      "no-clean-room": { type: "boolean", default: false },
      "period-years": { type: "string" },
      "use-case": { type: "string" },
      days: { type: "string" },
      quick: { type: "boolean", default: false },
      deep: { type: "boolean", default: false },
      sources: { type: "string" },
      emit: { type: "string" },
      "hiring-signals": { type: "boolean", default: false },
      competitors: { type: "boolean", default: false },
      subreddits: { type: "string" },
      strict: { type: "boolean", default: false },
      json: { type: "boolean", default: false },
      help: { type: "boolean", short: "h", default: false }
    }
  });

  if (values.help || positionals.length === 0) {
    process.stdout.write(`${HELP_TEXT}\n`);
    return 0;
  }

  const isSplitHorizon = values.split === true || values["split-horizon"] === true;
  const subcommand = positionals[0];
  const restQuery = positionals.slice(1).join(" ").trim();
  const deslop = new DeslopSearch();

  const buildDorkOptions = (): DorkOptions => {
    const opts: DorkOptions = {
      disableBlocklist: values["no-blocklist"] === true,
      smartTemporal: values.smart === true,
      splitHorizon: isSplitHorizon
    };
    if (values.era !== undefined) {
      opts.era = values.era as TemporalEra;
    }
    if (values.profile !== undefined) {
      opts.profile = values.profile as CommunityProfile;
    }
    const channels = splitCsv(values.channel);
    if (channels !== undefined) {
      opts.channels = channels as CommunityChannelName[];
    }
    if (values.engine !== undefined) {
      opts.engine = values.engine as SearchEngine;
    }
    if (values.before !== undefined) {
      opts.before = values.before;
    }
    if (values.after !== undefined) {
      opts.after = values.after;
    }
    const excludes = splitCsv(values.exclude);
    if (excludes !== undefined) {
      opts.excludeSites = excludes;
    }
    const includes = splitCsv(values.include);
    if (includes !== undefined) {
      opts.includeSites = includes;
    }
    return opts;
  };

  const cutoffYear =
    values["before-year"] !== undefined ? Number(values["before-year"]) : 2023;
  const limitPerSource =
    values.limit !== undefined ? Number(values.limit) : 4;
  const maxSlopScore =
    values["max-slop"] !== undefined ? Number(values["max-slop"]) : 0.59;

  if (subcommand === "pulse") {
    if (restQuery.length === 0) {
      throw new Error("Missing topic. Usage: deslop pulse \"<topic>\"");
    }
    const opts: Last30DaysPulseOptions = {};
    if (values.days !== undefined) {
      const parsedDays = Number(values.days);
      if (Number.isFinite(parsedDays) && parsedDays > 0) {
        opts.days = parsedDays;
      }
    }
    if (values.quick === true) {
      opts.depth = "quick" as PulseDepth;
    } else if (values.deep === true) {
      opts.depth = "deep" as PulseDepth;
    }
    const srcList = splitCsv(values.sources);
    if (srcList !== undefined) {
      opts.sources = srcList.map((s) => s.toLowerCase()) as PulseSourceName[];
    }
    if (values.emit !== undefined) {
      opts.emit = values.emit as PulseEmitFormat;
    }
    if (values["clean-room"] === true) {
      opts.cleanRoom = true;
    }
    if (values["hiring-signals"] === true) {
      opts.hiringSignals = true;
    }
    if (values.competitors === true) {
      opts.competitors = true;
    }
    const subList = splitCsv(values.subreddits);
    if (subList !== undefined) {
      opts.subreddits = subList;
    }
    const plan = deslop.planPulse(restQuery, opts);
    if (values.json) {
      process.stdout.write(`${JSON.stringify(plan, null, 2)}\n`);
    } else {
      process.stdout.write(`${formatPulsePlanTerminal(plan)}\n`);
    }
    return 0;
  }

  if (subcommand === "excavate") {
    if (restQuery.length === 0) {
      throw new Error("Missing search query. Usage: deslop excavate \"<terms>\"");
    }
    const opts: MultipolarExcavationOptions = {};
    if (values["use-case"] !== undefined) {
      opts.useCase = values["use-case"];
    }
    if (values["period-years"] !== undefined) {
      const parsedPeriod = Number(values["period-years"]);
      if (Number.isFinite(parsedPeriod) && parsedPeriod > 0) {
        opts.periodYears = parsedPeriod;
      }
    }
    if (values["no-clean-room"] === true) {
      opts.cleanRoom = false;
    } else if (values["clean-room"] === true) {
      opts.cleanRoom = true;
    }
    const jurList = splitCsv(values.jurisdictions);
    if (jurList !== undefined) {
      opts.jurisdictions = jurList.map((j) => j.toUpperCase()) as MultipolarJurisdictionCode[];
    }
    if (values.engine !== undefined) {
      opts.engine = values.engine as SearchEngine;
    }
    const plan = deslop.excavateMultipolar(restQuery, opts);
    if (values.json) {
      process.stdout.write(`${JSON.stringify(plan, null, 2)}\n`);
    } else {
      process.stdout.write(`${formatMultipolarPlanTerminal(plan)}\n`);
    }
    return 0;
  }

  if (subcommand === "query") {
    if (restQuery.length === 0) {
      throw new Error("Missing search query. Usage: deslop query \"<terms>\"");
    }
    if (isSplitHorizon) {
      const plan = deslop.compileSplitHorizon(restQuery, buildDorkOptions(), cutoffYear);
      if (values.json) {
        process.stdout.write(`${JSON.stringify(plan, null, 2)}\n`);
      } else {
        process.stdout.write(`${plan.formattedReport}\n`);
      }
      return 0;
    }

    const compiled = deslop.compileQuery(restQuery, buildDorkOptions());
    if (values.json) {
      process.stdout.write(`${JSON.stringify(compiled, null, 2)}\n`);
    } else {
      process.stdout.write(`Compiled Query : ${compiled.compiledQuery}\n`);
      process.stdout.write(`Engine URL     : ${compiled.searchUrl}\n`);
      process.stdout.write(
        `Operators      : ${compiled.operatorCount}/${compiled.operatorBudget} (${compiled.engine}, era=${compiled.eraApplied})\n`
      );
      for (const warning of compiled.warnings) {
        process.stderr.write(`[WARN] ${warning}\n`);
      }
    }
    return 0;
  }

  if (subcommand === "split") {
    if (restQuery.length === 0) {
      throw new Error("Missing search query. Usage: deslop split \"<terms>\"");
    }
    if (values.plan === true) {
      const plan = deslop.compileSplitHorizon(restQuery, buildDorkOptions(), cutoffYear);
      process.stdout.write(values.json ? `${JSON.stringify(plan, null, 2)}\n` : `${plan.formattedReport}\n`);
      return 0;
    }
    const report = await deslop.liveSplitHorizonSearch(restQuery, {
      cutoffYear,
      limitPerSource,
      maxSlopScore,
      dorkOptions: buildDorkOptions()
    });
    process.stdout.write(values.json ? `${JSON.stringify(report, null, 2)}\n` : `${report.formattedReport}\n`);
    return 0;
  }

  if (subcommand === "routes" || subcommand === "urls") {
    if (restQuery.length === 0) {
      throw new Error("Missing search query. Usage: deslop routes \"<terms>\"");
    }
    const routes = deslop.buildRoutes(restQuery, buildDorkOptions());
    if (values.json) {
      process.stdout.write(`${JSON.stringify(routes, null, 2)}\n`);
    } else {
      for (const route of routes) {
        process.stdout.write(`\n[${route.channel}] ${route.label}\n`);
        process.stdout.write(`  Dork   : ${route.compiledQuery}\n`);
        process.stdout.write(`  Engine : ${route.engineUrl}\n`);
        if (route.nativeSearchUrl !== undefined) {
          process.stdout.write(`  Native : ${route.nativeSearchUrl}\n`);
        }
      }
    }
    return 0;
  }

  if (subcommand === "classify") {
    let body = values.text ?? restQuery;
    if (values.file !== undefined) {
      body = readFileSync(values.file, { encoding: "utf-8" });
    }
    const classifyArgs: { text: string; title?: string; url?: string } = { text: body };
    if (values.title !== undefined) {
      classifyArgs.title = values.title;
    }
    if (values.url !== undefined) {
      classifyArgs.url = values.url;
    }
    const report = deslop.classifyText(classifyArgs);
    if (values.json) {
      process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
    } else {
      process.stdout.write(`Verdict          : ${report.verdict} (score=${report.score})\n`);
      process.stdout.write(`Technical Density: ${report.technicalDensity}\n`);
      if (report.signals.length > 0) {
        process.stdout.write(`Signals:\n`);
        for (const sig of report.signals) {
          process.stdout.write(`  - [${sig.code}] (${sig.weight >= 0 ? "+" : ""}${sig.weight}): ${sig.detail}\n`);
        }
      }
    }
    return 0;
  }

  if (subcommand === "filter") {
    if (values.file === undefined) {
      throw new Error("Missing --file <results.json> for filter subcommand.");
    }
    const rawJson = readFileSync(values.file, { encoding: "utf-8" });
    const parsed = JSON.parse(rawJson) as RawSearchResult[];
    const filtered = deslop.filterResults(parsed, { maxSlopScore });
    if (values.json) {
      process.stdout.write(`${JSON.stringify(filtered, null, 2)}\n`);
    } else {
      process.stdout.write(
        `Filtered ${filtered.stats.total} results -> Kept ${filtered.stats.keptCount}, Discarded ${filtered.stats.discardedCount}\n`
      );
      for (const item of filtered.kept) {
        process.stdout.write(
          `  [KEEP rank=${item.rankScore} slop=${item.classification.score}] ${item.title} (${item.url})\n`
        );
      }
    }
    return 0;
  }

  if (subcommand === "verify") {
    if (values.file === undefined) {
      throw new Error("Missing --file <path.md> for verify subcommand. Usage: deslop verify --file <caminho.md> [--strict]");
    }
    const cert = await deslop.verifyFile(values.file, {
      strict: values.strict === true
    });
    if (values.json) {
      process.stdout.write(`${JSON.stringify(cert, null, 2)}\n`);
    } else {
      process.stdout.write(formatCertificateTerminal(cert));
    }
    return cert.approved ? 0 : 1;
  }


  if (subcommand === "live") {
    if (restQuery.length === 0) {
      throw new Error("Missing search query. Usage: deslop live \"<terms>\"");
    }
    if (isSplitHorizon) {
      const splitReport = await deslop.liveSplitHorizonSearch(restQuery, {
        cutoffYear,
        limitPerSource,
        maxSlopScore,
        dorkOptions: buildDorkOptions()
      });
      if (values.json) {
        process.stdout.write(`${JSON.stringify(splitReport, null, 2)}\n`);
      } else {
        process.stdout.write(`${splitReport.formattedReport}\n`);
      }
      return 0;
    }

    const report = await deslop.liveArchiveSearch(restQuery, {
      beforeYear: cutoffYear,
      limitPerSource: values.limit !== undefined ? Number(values.limit) : 5
    });
    if (values.json) {
      process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
    } else {
      process.stdout.write(
        `Live Human-Archive Results (before:${cutoffYear}) - Kept ${report.stats.keptCount}/${report.stats.total}:\n`
      );
      for (const hit of report.kept) {
        process.stdout.write(
          `\n- [${hit.source ?? "web"}] ${hit.title}\n  URL  : ${hit.url}\n  Score: rank=${hit.rankScore}, slop=${hit.classification.score} (${hit.classification.verdict})\n`
        );
      }
    }
    return 0;
  }

  // Fallback: treat entire positional input as a direct query
  const directQuery = positionals.join(" ").trim();
  if (isSplitHorizon) {
    const plan = deslop.compileSplitHorizon(directQuery, buildDorkOptions(), cutoffYear);
    process.stdout.write(values.json ? `${JSON.stringify(plan, null, 2)}\n` : `${plan.formattedReport}\n`);
    return 0;
  }

  const compiled = deslop.compileQuery(directQuery, buildDorkOptions());
  if (values.json) {
    process.stdout.write(`${JSON.stringify(compiled, null, 2)}\n`);
  } else {
    process.stdout.write(`${compiled.compiledQuery}\n`);
  }
  return 0;
}

runCli(process.argv.slice(2)).then(
  (code) => {
    process.exitCode = code;
  },
  (err: unknown) => {
    const msg = err instanceof Error ? err.message : String(err);
    process.stderr.write(`[ERROR] ${msg}\n`);
    process.exitCode = 1;
  }
);
