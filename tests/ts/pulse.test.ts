import { describe, expect, it } from "vitest";
import {
  buildLast30DaysPulsePlan,
  deslopPulse,
  executeDeslopTool,
  triagePulseItems
} from "../../src/index.js";
import type { RawPulseItem } from "../../src/index.js";

const SPAM: RawPulseItem = {
  platform: "web",
  title: "Ultimate Guide 2026",
  url: "https://codegrepper.com/code-examples/foo",
  text: "In today's fast-paced digital landscape, let's dive deep into this."
};

const REDDIT: RawPulseItem = {
  platform: "reddit",
  title: "Switched from Codex to Claude Code, 3 weeks in",
  url: "https://www.reddit.com/r/ClaudeAI/comments/abc/switched/",
  text: "Ran both on the same 40k LOC repo. Claude Code needed `--resume` twice; Codex timed out on the monorepo build.",
  upvotes: 320,
  comments: 88
};

describe("Layer 9 / Mode 12 last30days pulse plan", () => {
  it("builds a privacy-safe default plan", () => {
    const plan = deslopPulse("Claude Code vs Codex");
    expect(plan.protocolVersion).toBe("2.4.0");
    expect(plan.upstreamEngine).toBe("last30days-v4.8.1");
    expect(plan.days).toBe(30);
    expect(plan.isComparative).toBe(true);
    expect(plan.comparativeEntities).toEqual(["Claude Code", "Codex"]);
    expect(plan.cliArgs).toContain("--no-browser-cookies");
    expect(plan.cliArgs).not.toContain("--no-research-persistence");
  });

  it("clean room adds --no-research-persistence and blocks --store", () => {
    const plan = buildLast30DaysPulsePlan("rust async", { cleanRoom: true, store: true });
    expect(plan.cliArgs).toContain("--no-research-persistence");
    expect(plan.cliArgs).not.toContain("--store");
    expect(plan.cleanRoomIsolation).toBe(true);
  });

  it("clamps days and honors cookie opt-in only when explicit", () => {
    expect(buildLast30DaysPulsePlan("x topic", { days: 9999 }).days).toBe(365);
    expect(buildLast30DaysPulsePlan("x topic", { days: -4 }).days).toBe(30);
    expect(buildLast30DaysPulsePlan("x topic", { allowBrowserCookies: true }).cliArgs).not.toContain(
      "--no-browser-cookies"
    );
  });

  it("negative: rejects empty topic, zero-width topic and unknown source", () => {
    expect(() => buildLast30DaysPulsePlan("   ")).toThrow(RangeError);
    expect(() => buildLast30DaysPulsePlan("\u200b\u200b")).toThrow(RangeError);
    expect(() =>
      buildLast30DaysPulsePlan("ok", { sources: ["notasource" as never] })
    ).toThrow(RangeError);
  });

  it("MCP tool deslop_last30days_pulse works", () => {
    const plan = executeDeslopTool("deslop_last30days_pulse", {
      topic: "AI agents",
      days: 14,
      clean_room: true
    }) as { days: number; cleanRoomIsolation: boolean };
    expect(plan.days).toBe(14);
    expect(plan.cleanRoomIsolation).toBe(true);
  });
});

describe("Layer 9 triage epistemic gates", () => {
  it("drops slop, caps social RELATO at Grade C, preserves market and primary FATO", () => {
    const report = triagePulseItems([
      SPAM,
      REDDIT,
      {
        platform: "polymarket",
        title: "Will X ship by June?",
        url: "https://polymarket.com/event/x",
        text: "Market odds 62% yes",
        probability: 0.62
      },
      {
        platform: "github",
        title: "anthropics/claude-code release",
        url: "https://github.com/anthropics/claude-code/releases",
        text: "Release notes: fixes resume bug, adds hooks.",
        isOfficialOrPrimary: true
      }
    ]);
    expect(report.stats.slopFilteredCount).toBeGreaterThanOrEqual(1);
    expect(report.kept.some((i) => i.url === SPAM.url)).toBe(false);

    const reddit = report.kept.find((i) => i.platform === "reddit");
    expect(reddit?.ontologicalType).toBe("RELATO");
    expect(reddit?.evidenceGrade).toBe("C");

    const market = report.kept.find((i) => i.platform === "polymarket");
    expect(market?.ontologicalType).toBe("FATO");
    expect(report.stats.hasPredictionMarketSignal).toBe(true);

    const gh = report.kept.find((i) => i.platform === "github");
    expect(gh?.ontologicalType).toBe("FATO");
  });

  it("mutation guard: no RELATO item is ever graded A or B", () => {
    const report = triagePulseItems(
      ["reddit", "x", "youtube", "hn", "bluesky", "tiktok"].map((platform) => ({
        platform,
        title: `Field report on ${platform}`,
        url: `https://example.org/${platform}/1`,
        text: "I measured 212ms p95 latency after upgrading to v2.1 on my 3 node cluster.",
        upvotes: 100000,
        comments: 50000
      }))
    );
    for (const item of report.kept) {
      expect(item.ontologicalType).toBe("RELATO");
      expect(["A", "B"]).not.toContain(item.evidenceGrade);
    }
  });
});
