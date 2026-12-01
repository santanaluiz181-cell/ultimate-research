#!/usr/bin/env node
/**
 * Ultimate Research - Native Bridge to Vendored /last30days v4.8.1 Engine
 * Runs pure-stdlib Python 3.12+ real-time multi-platform research (Reddit, HN, Polymarket,
 * YouTube, GitHub, Bluesky, Web, optional BYOK X/TikTok/Instagram) with strict privacy
 * defaults (--no-browser-cookies) and pipes results through Super Deslop SlopClassifier +
 * Layer 8/9 ontological grading (RELATO capped at Grade C).
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { loadDeslopSdk } from "./deslop-bridge.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));

const OPTIONAL_BYOK_ENV_KEYS = [
  "SCRAPECREATORS_API_KEY",
  "OPENAI_API_KEY",
  "XAI_API_KEY",
  "X_BEARER_TOKEN",
  "BRAVE_API_KEY",
  "PERPLEXITY_API_KEY",
  "OPENROUTER_API_KEY",
  "PARALLEL_API_KEY",
  "BSKY_HANDLE"
];

const ZERO_KEY_PLATFORMS = [
  "reddit",
  "hackernews",
  "polymarket",
  "youtube",
  "github",
  "bluesky",
  "arxiv",
  "web"
];

export function resolvePython312() {
  const candidates = [
    process.env.LAST30DAYS_PYTHON,
    "python",
    "python3",
    "python3.12",
    "python3.13"
  ].filter(Boolean);

  for (const bin of candidates) {
    try {
      const check = spawnSync(
        bin,
        [
          "-I",
          "-c",
          "import sys; print(f'{sys.version_info[0]}.{sys.version_info[1]}.{sys.version_info[2]}'); raise SystemExit(0 if sys.version_info >= (3, 12) else 1)"
        ],
        { encoding: "utf-8", timeout: 5000 }
      );
      if (check.status === 0) {
        return {
          available: true,
          executable: bin,
          version: (check.stdout || "").trim()
        };
      }
    } catch {
      // continue trying next candidate
    }
  }
  return {
    available: false,
    executable: null,
    version: null,
    reason: "Python 3.12+ interpreter not found on PATH or LAST30DAYS_PYTHON."
  };
}

export function resolveLast30DaysEngine() {
  const rootDir = resolve(__dirname, "..");
  const engineDir = join(rootDir, "engines", "last30days");
  const scriptPath = join(engineDir, "scripts", "last30days.py");
  const watchlistPath = join(engineDir, "scripts", "watchlist.py");
  const briefingPath = join(engineDir, "scripts", "briefing.py");
  const metaPath = join(engineDir, "UPSTREAM_VERSION.json");

  let upstreamMeta = null;
  if (existsSync(metaPath)) {
    try {
      upstreamMeta = JSON.parse(readFileSync(metaPath, "utf-8"));
    } catch {
      upstreamMeta = null;
    }
  }

  const py = resolvePython312();
  const byokStatus = {};
  for (const key of OPTIONAL_BYOK_ENV_KEYS) {
    byokStatus[key] = Boolean(process.env[key] && process.env[key].trim().length > 0);
  }

  return {
    installed: existsSync(scriptPath),
    engineDir,
    scriptPath: existsSync(scriptPath) ? scriptPath : null,
    watchlistPath: existsSync(watchlistPath) ? watchlistPath : null,
    briefingPath: existsSync(briefingPath) ? briefingPath : null,
    upstreamRepo: upstreamMeta?.upstreamRepo || "mvanhorn/last30days-skill",
    upstreamVersion: upstreamMeta?.upstreamVersion || "4.8.1",
    upstreamCommit: upstreamMeta?.upstreamCommit || null,
    license: upstreamMeta?.license || "MIT",
    python312Ready: py.available,
    pythonExecutable: py.executable,
    pythonVersion: py.version,
    zeroKeySources: ZERO_KEY_PLATFORMS,
    optionalByokConfigured: byokStatus
  };
}

function execPythonScript(scriptPath, cliArgs, options = {}) {
  const py = resolvePython312();
  if (!py.available || !py.executable) {
    throw new Error(py.reason || "Python 3.12+ is required to run engines/last30days.");
  }
  if (!scriptPath || !existsSync(scriptPath)) {
    throw new Error(`last30days script not found at ${String(scriptPath)}`);
  }

  const env = {
    ...process.env,
    PYTHONIOENCODING: "utf-8"
  };

  if (options.cleanRoom === true || options.noPersist === true) {
    env.LAST30DAYS_MEMORY_DIR = "";
  }

  const timeoutMs =
    typeof options.timeoutMs === "number" && options.timeoutMs > 0 ? options.timeoutMs : 120000;

  const res = spawnSync(py.executable, [scriptPath, ...cliArgs], {
    encoding: "utf-8",
    env,
    timeout: timeoutMs,
    maxBuffer: 16 * 1024 * 1024
  });

  const stdout = res.stdout || "";
  const stderr = res.stderr || "";
  let parsedJson = null;
  const trimmedOut = stdout.trim();
  if (trimmedOut.startsWith("{") || trimmedOut.startsWith("[")) {
    try {
      parsedJson = JSON.parse(trimmedOut);
    } catch {
      parsedJson = null;
    }
  }

  return {
    ok: res.status === 0 && !res.error,
    exitCode: res.status ?? 1,
    stdout,
    stderr,
    parsedJson,
    error: res.error ? res.error.message : null,
    pythonBin: py.executable,
    scriptPath,
    commandArgs: cliArgs
  };
}

export function runLast30DaysEngine(cliArgs = [], options = {}) {
  const info = resolveLast30DaysEngine();
  if (!info.installed || !info.scriptPath) {
    throw new Error("Vendored engines/last30days/scripts/last30days.py is not installed.");
  }

  const safeArgs = [...cliArgs];
  const isDiagnostic =
    safeArgs.includes("--diagnose") || safeArgs.includes("--preflight") || safeArgs.includes("--help");

  if (options.allowBrowserCookies !== true && !safeArgs.includes("--no-browser-cookies") && !safeArgs.includes("--help")) {
    safeArgs.push("--no-browser-cookies");
  }

  if (
    (options.cleanRoom === true || options.noPersist === true) &&
    !isDiagnostic &&
    !safeArgs.includes("--no-research-persistence")
  ) {
    safeArgs.push("--no-research-persistence");
  }

  return execPythonScript(info.scriptPath, safeArgs, options);
}

export function runWatchlist(cliArgs = [], options = {}) {
  const info = resolveLast30DaysEngine();
  if (!info.watchlistPath) {
    throw new Error("Vendored engines/last30days/scripts/watchlist.py is not installed.");
  }
  return execPythonScript(info.watchlistPath, cliArgs, options);
}

export function runBriefing(cliArgs = [], options = {}) {
  const info = resolveLast30DaysEngine();
  if (!info.briefingPath) {
    throw new Error("Vendored engines/last30days/scripts/briefing.py is not installed.");
  }
  return execPythonScript(info.briefingPath, cliArgs, options);
}

const KNOWN_PLATFORM_KEYS = [
  "reddit",
  "x",
  "youtube",
  "hackernews",
  "hn",
  "polymarket",
  "github",
  "bluesky",
  "tiktok",
  "instagram",
  "web",
  "arxiv",
  "devto",
  "v2ex",
  "juejin",
  "techmeme",
  "threads",
  "trustpilot",
  "items"
];

export function extractItemsFromLast30DaysJson(rawPayload) {
  if (!rawPayload || typeof rawPayload !== "object") {
    return [];
  }

  const normalized = [];

  const pushEntry = (platformHint, entry) => {
    if (!entry || typeof entry !== "object") return;
    const platform = String(entry.platform || entry.source || platformHint || "web")
      .trim()
      .toLowerCase();
    const title = String(entry.title || entry.question || entry.headline || entry.name || "").trim();
    const url = String(entry.url || entry.permalink || entry.link || "").trim();
    const text = String(
      entry.text ||
        entry.body ||
        entry.snippet ||
        entry.selftext ||
        entry.summary ||
        entry.description ||
        title
    ).trim();
    if (!title && !text) return;

    const upvotes = Number(entry.upvotes ?? entry.score ?? entry.points ?? entry.likes ?? 0);
    const comments = Number(entry.comments ?? entry.num_comments ?? entry.replies ?? 0);
    const views = Number(entry.views ?? entry.view_count ?? 0);
    const probRaw = entry.probability ?? entry.yes_price ?? entry.outcome_price;
    const probability =
      typeof probRaw === "number" && Number.isFinite(probRaw) ? probRaw : undefined;

    normalized.push({
      platform: platform === "hackernews" ? "hn" : platform,
      title: title || text.slice(0, 100),
      url: url || `https://${platform}.local/item`,
      text,
      ...(entry.date || entry.published_at || entry.created_at
        ? { publishedAt: String(entry.date || entry.published_at || entry.created_at) }
        : {}),
      ...(Number.isFinite(upvotes) && upvotes > 0 ? { upvotes } : {}),
      ...(Number.isFinite(comments) && comments > 0 ? { comments } : {}),
      ...(Number.isFinite(views) && views > 0 ? { views } : {}),
      ...(probability !== undefined ? { probability } : {}),
      ...(typeof entry.isOfficialOrPrimary === "boolean"
        ? { isOfficialOrPrimary: entry.isOfficialOrPrimary }
        : {})
    });
  };

  if (Array.isArray(rawPayload)) {
    for (const item of rawPayload) {
      pushEntry("web", item);
    }
    return normalized;
  }

  for (const key of KNOWN_PLATFORM_KEYS) {
    if (Array.isArray(rawPayload[key])) {
      for (const entry of rawPayload[key]) {
        pushEntry(key === "items" ? entry?.platform || "web" : key, entry);
      }
    }
  }

  return normalized;
}

export async function filterLast30DaysPayload(rawPayload, options = {}) {
  const sdk = await loadDeslopSdk();
  const extracted = extractItemsFromLast30DaysJson(rawPayload);
  const triaged = sdk.triagePulseItems(extracted, {
    ...(typeof options.maxSlopScore === "number" ? { maxSlopScore: options.maxSlopScore } : {}),
    ...(typeof options.dropSuspicious === "boolean" ? { dropSuspicious: options.dropSuspicious } : {})
  });
  return {
    engine: "last30days-v4.8.1",
    rawItemCount: extracted.length,
    triaged
  };
}

const invokedDirectly =
  process.argv[1] &&
  resolve(process.argv[1]).toLowerCase() === resolve(fileURLToPath(import.meta.url)).toLowerCase();

if (invokedDirectly) {
  const cmd = (process.argv[2] || "status").toLowerCase();

  if (cmd === "status") {
    process.stdout.write(`${JSON.stringify(resolveLast30DaysEngine(), null, 2)}\n`);
  } else if (cmd === "diagnose") {
    const res = runLast30DaysEngine(["--diagnose"], { noPersist: true });
    process.stdout.write(
      `${JSON.stringify(
        {
          bridge: resolveLast30DaysEngine(),
          ok: res.ok,
          exitCode: res.exitCode,
          diagnose: res.parsedJson || res.stdout.trim(),
          stderr: res.stderr.trim() || undefined
        },
        null,
        2
      )}\n`
    );
    process.exitCode = res.ok ? 0 : 1;
  } else if (cmd === "preflight") {
    const res = runLast30DaysEngine(["--preflight"], { noPersist: true });
    process.stdout.write(res.stdout || res.stderr);
    process.exitCode = res.ok ? 0 : 1;
  } else if (cmd === "watchlist") {
    const res = runWatchlist(process.argv.slice(3));
    process.stdout.write(res.stdout || res.stderr);
    process.exitCode = res.ok ? 0 : 1;
  } else if (cmd === "briefing") {
    const res = runBriefing(process.argv.slice(3));
    process.stdout.write(res.stdout || res.stderr);
    process.exitCode = res.ok ? 0 : 1;
  } else if (cmd === "run") {
    const { values, positionals } = parseArgs({
      args: process.argv.slice(3),
      allowPositionals: true,
      options: {
        days: { type: "string" },
        quick: { type: "boolean", default: false },
        deep: { type: "boolean", default: false },
        sources: { type: "string" },
        emit: { type: "string", default: "compact" },
        "clean-room": { type: "boolean", default: false },
        "hiring-signals": { type: "boolean", default: false },
        competitors: { type: "boolean", default: false },
        store: { type: "boolean", default: false },
        subreddits: { type: "string" },
        deslop: { type: "boolean", default: false },
        json: { type: "boolean", default: false }
      }
    });

    const topic = positionals.join(" ").trim();
    if (!topic) {
      process.stderr.write(
        'Usage: node scripts/last30days-bridge.mjs run "<topic>" [--days 30] [--quick|--deep] [--sources reddit,hn,polymarket] [--emit compact|json|md|html] [--clean-room] [--deslop]\n'
      );
      process.exitCode = 1;
    } else {
      const sdk = await loadDeslopSdk();
      const emitMode = values.deslop || values.json ? "json" : values.emit || "compact";
      const plan = sdk.buildLast30DaysPulsePlan(topic, {
        ...(values.days ? { days: Number(values.days) } : {}),
        depth: values.quick ? "quick" : values.deep ? "deep" : "default",
        ...(values.sources
          ? { sources: values.sources.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean) }
          : {}),
        emit: emitMode,
        cleanRoom: values["clean-room"] === true,
        hiringSignals: values["hiring-signals"] === true,
        competitors: values.competitors === true,
        store: values.store === true,
        ...(values.subreddits
          ? { subreddits: values.subreddits.split(",").map((s) => s.trim()).filter(Boolean) }
          : {})
      });

      const execRes = runLast30DaysEngine(plan.cliArgs, {
        cleanRoom: values["clean-room"] === true
      });

      if (!execRes.ok) {
        process.stderr.write(execRes.stderr || execRes.error || "last30days execution failed\n");
        process.exitCode = execRes.exitCode || 1;
      } else if (values.deslop && execRes.parsedJson) {
        const filtered = await filterLast30DaysPayload(execRes.parsedJson);
        process.stdout.write(`${JSON.stringify({ plan, ...filtered }, null, 2)}\n`);
      } else {
        process.stdout.write(execRes.stdout);
      }
    }
  } else {
    process.stdout.write(
      "Usage: node scripts/last30days-bridge.mjs [status|diagnose|preflight|run \"<topic>\"|watchlist|briefing]\n"
    );
  }
}
