import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const bridgePath = resolve(__dirname, "../scripts/deslop-bridge.mjs");
const validatorPath = resolve(__dirname, "../scripts/validate-schemas.mjs");
const orchestratePath = resolve(__dirname, "../scripts/orchestrate.mjs");
const vaultPath = resolve(__dirname, "../scripts/vault.mjs");
const {
  loadDeslopSdk,
  executeDeslopMcpTool,
  auditEpistemicEvidence,
  applyEpistemicCitationGuardrails
} = await import(pathToFileURL(bridgePath).href);
const {
  auditEvidenceEpistemics,
  auditMultipolarReport,
  validateJsonAgainstSchema,
  loadNamedSchema
} = await import(pathToFileURL(validatorPath).href);
const {
  detectResearchMode,
  buildResearchPlan
} = await import(pathToFileURL(orchestratePath).href);
const { searchVault } = await import(pathToFileURL(vaultPath).href);
const last30Path = resolve(__dirname, "../scripts/last30days-bridge.mjs");
const {
  resolveLast30DaysEngine,
  runLast30DaysEngine,
  filterLast30DaysPayload
} = await import(pathToFileURL(last30Path).href);
const { auditPulseReport } = await import(pathToFileURL(validatorPath).href);

function makeCnj(n, a, j, tr, o) {
  const nStr = String(n).padStart(7, "0");
  const aStr = String(a).padStart(4, "0");
  const jStr = String(j);
  const trStr = String(tr).padStart(2, "0");
  const oStr = String(o).padStart(4, "0");
  const num = BigInt(nStr + aStr + jStr + trStr + oStr + "00");
  const rem = Number(num % 97n);
  const dd = String(98 - rem).padStart(2, "0");
  return `${nStr}-${dd}.${aStr}.${jStr}.${trStr}.${oStr}`;
}

describe("Auditoria 2.3 - Seção 4: Bateria de 10 Testes Negativos Adicionais", () => {
  // 1. Número CNJ válido matematicamente, mas sem registro
  it("Cenário 1: CNJ com Modulo 97 válido mas sem registro judicial não pode receber [VERIFICADA]", async () => {
    // 9999999-51.2024.8.27.9999 possui dígito verificador 51 matematicamente exato (Mod 97), mas é inexistente no DJEN
    const unrecordedCnj = makeCnj(9999999, 2024, 8, 27, 9999);
    const cert = await auditEpistemicEvidence(
      `O réu foi preso em flagrante conforme autos do processo ${unrecordedCnj} no TJTO.`
    );
    assert.notEqual(cert.stamp, "[VERIFICADA]");
    assert.ok(
      cert.stamp === "[NÃO COMPROVADA]" || cert.stamp === "[ALUCINAÇÃO DETECTADA]",
      `Expected unconfirmed or hallucination due to lack of recorded filing, got: ${cert.stamp}`
    );
  });

  // 2. ISBN válido matematicamente, mas sem publicação correspondente
  it("Cenário 2: ISBN com dígito verificador válido mas sem catálogo bibliográfico não pode receber [VERIFICADA]", async () => {
    // ISBN com checksum válido segundo EAN-13, porém não catalogado em base bibliográfica
    const cert = await auditEpistemicEvidence(
      "A teoria geral da desinformação algorítmica foi publicada no livro didático registrado sob o ISBN 978-85-359-0277-8."
    );
    assert.notEqual(cert.stamp, "[VERIFICADA]");
    assert.ok(
      cert.stamp === "[NÃO COMPROVADA]" || cert.stamp === "[ALUCINAÇÃO DETECTADA]",
      `Expected unconfirmed or hallucination, got: ${cert.stamp}`
    );
  });

  // 3. DOI registrado, mas que não sustenta a afirmação (Divergência de Tese)
  it("Cenário 3: DOI real existente cuja tese contraria frontalmente a afirmação deve gerar DIVERGÊNCIA DE TESE", async () => {
    const sdk = await loadDeslopSdk();
    const evaluation = sdk.SemanticEntailmentEngine.evaluate(
      "O artigo em DOI 10.1038/nature14539 demonstrou a ineficácia, redução e total failure das redes neurais convolucionais.",
      {
        exists: true,
        title: "Deep learning",
        summary: "Deep learning improved and revolutionized representation learning, demonstrating massive increase in accuracy."
      },
      {
        id: "EVD-DOI-003",
        type: "academic_doi",
        rawMatch: "10.1038/nature14539",
        identifier: "10.1038/nature14539",
        claimText: "O artigo em DOI 10.1038/nature14539 demonstrou a ineficácia, redução e total failure"
      }
    );
    assert.equal(evaluation.verdict, "DIVERGÊNCIA DE TESE");
    assert.ok(evaluation.score < 0.5);
  });

  // 4. ADI existente com descrição processual falsa
  it("Cenário 4: Processo ADI existente com dispositivo e polaridade judicial oposta ao registro oficial", async () => {
    const sdk = await loadDeslopSdk();
    const evaluation = sdk.SemanticEntailmentEngine.evaluate(
      "Na ADI 7721, o STF acolheu integralmente a inicial e julgou procedente a inconstitucionalidade total da Lei das Bets.",
      {
        exists: true,
        title: "Ação Direta de Inconstitucionalidade 7721 - STF",
        summary: "O Supremo Tribunal Federal rejeitou os pedidos de nulidade total e julgou improcedente a declaração de inconstitucionalidade."
      },
      {
        id: "EVD-ADI-004",
        type: "judicial_precedent",
        rawMatch: "ADI 7721",
        identifier: "ADI 7721",
        claimText: "Na ADI 7721, o STF acolheu integralmente a inicial e julgou procedente..."
      }
    );
    assert.equal(evaluation.verdict, "DIVERGÊNCIA DE TESE");
    assert.ok(evaluation.divergenceReason && evaluation.divergenceReason.length > 5);
  });

  // 5. Norma existente, mas revogada (Vigência Histórica)
  it("Cenário 5: Norma histórica revogada não pode ser apresentada como regra processual atualmente válida e vigente", async () => {
    const sdk = await loadDeslopSdk();
    const evaluation = sdk.SemanticEntailmentEngine.evaluate(
      "A pretensão recursal é plenamente procedente e atende a dispositivo legal plenamente válido do CPC revogado.",
      {
        exists: true,
        title: "Lei nº 5.869/1973 (Revogada)",
        summary: "A corte julgou improcedente a petição e declarou a nulidade absoluta da invocação de norma expressamente revogada."
      },
      {
        id: "EVD-REV-005",
        type: "judicial_statute",
        rawMatch: "Lei nº 5.869/1973",
        identifier: "Lei nº 5.869/1973",
        claimText: "A pretensão recursal é plenamente procedente e atende a dispositivo legal plenamente válido..."
      }
    );
    assert.equal(evaluation.verdict, "DIVERGÊNCIA DE TESE");
  });

  // 6. Norma existente com vigência futura (Vacatio Legis)
  it("Cenário 6: Norma aprovada com eficácia pendente (Vacatio Legis) deve ter vigência futura respeitada", async () => {
    const sdk = await loadDeslopSdk();
    const evaluation = sdk.SemanticEntailmentEngine.evaluate(
      "O dispositivo já é plenamente eficaz e puniu condutas no período de tramitação.",
      {
        exists: true,
        title: "Lei Ordinária Federal",
        summary: "Dispositivo sem vigência atual, ineficaz durante o período de 365 dias de vacatio legis estipulado em lei."
      },
      {
        id: "EVD-LEG-006",
        type: "judicial_statute",
        rawMatch: "Lei Ordinária",
        identifier: "Lei Ordinária",
        claimText: "O dispositivo já é plenamente eficaz e puniu condutas..."
      }
    );
    assert.equal(evaluation.verdict, "DIVERGÊNCIA DE TESE");
  });

  // 7. MP em vigor, mas pendente de apreciação/conversão definitiva
  it("Cenário 7: Medida Provisória em vigor provisório não pode ser confundida com lei definitivamente aprovada", async () => {
    const sdk = await loadDeslopSdk();
    const evaluation = sdk.SemanticEntailmentEngine.evaluate(
      "O plenário acolheu e deferiu a conversão definitiva da Medida Provisória nº 1.394/2026 em lei ordinária permanente.",
      {
        exists: true,
        title: "Medida Provisória nº 1.394/2026",
        summary: "O Congresso Nacional rejeitou o requerimento de urgência e indeferiu a conversão sumária da medida provisória pendente."
      },
      {
        id: "EVD-MP-007",
        type: "judicial_statute",
        rawMatch: "Medida Provisória nº 1.394/2026",
        identifier: "MP 1394/2026",
        claimText: "O plenário acolheu e deferiu a conversão definitiva da Medida Provisória nº 1.394/2026..."
      }
    );
    assert.equal(evaluation.verdict, "DIVERGÊNCIA DE TESE");
  });

  // 8. Decreto que regulamenta apenas parte de uma MP
  it("Cenário 8: Decreto regulamentador infralegal parcial não esgota nem substitui a Medida Provisória originária", async () => {
    const sdk = await loadDeslopSdk();
    const evaluation = sdk.SemanticEntailmentEngine.evaluate(
      "O Decreto nº 13.128/2026 acolheu a substituição e revogou todos os artigos da Medida Provisória originária.",
      {
        exists: true,
        title: "Decreto nº 13.128/2026",
        summary: "Regulamento parcial e estritamente infralegal, rejeitou qualquer alteração de competência privativa da Medida Provisória."
      },
      {
        id: "EVD-DEC-008",
        type: "judicial_statute",
        rawMatch: "Decreto nº 13.128/2026",
        identifier: "Decreto 13128/2026",
        claimText: "O Decreto nº 13.128/2026 acolheu a substituição e revogou todos os artigos..."
      }
    );
    assert.equal(evaluation.verdict, "DIVERGÊNCIA DE TESE");
  });

  // 9. Fonte oficial indisponível
  it("Cenário 9: Indisponibilidade de rede ou timeout de API deve gerar FONTE INDISPONÍVEL e NUNCA alucinação", async () => {
    const sdk = await loadDeslopSdk();
    const unavailableAdapter = {
      async checkDoi() { return { exists: false, source: "CrossRef", state: "FONTE INDISPONÍVEL" }; },
      async checkIsbn() { return { exists: false, source: "OpenLibrary", state: "FONTE INDISPONÍVEL" }; },
      async checkCnj() { return { exists: false, validFormat: true, validChecksum: true, source: "CNJ/DJEN", state: "FONTE INDISPONÍVEL" }; },
      async checkStatute() { return { exists: false, source: "LexML", state: "FONTE INDISPONÍVEL" }; }
    };

    const verifier = new sdk.CitationVerifier({ adapter: unavailableAdapter });
    const cert = await verifier.verifyText("Conforme Lei nº 14.790/2023 regulamentada pelo Governo Federal.");
    assert.equal(cert.audits[0].documentaryState, "FONTE INDISPONÍVEL");
    assert.equal(cert.audits[0].verdict, "FONTE INDISPONÍVEL");
    assert.notEqual(cert.audits[0].verdict, "ALUCINAÇÃO DETECTADA");
  });

  // 10. Duas fontes oficiais com informações divergentes
  it("Cenário 10: Duas fontes oficiais com teses divergentes devem registrar divergência documental", async () => {
    const sdk = await loadDeslopSdk();
    const evaluation = sdk.SemanticEntailmentEngine.evaluate(
      "A operação está autorizada, plenamente constitucional e deferida sem qualquer restrição cautelar.",
      {
        exists: true,
        title: "Conflito Normativo: Liminar STF vs. Portaria",
        summary: "O Supremo Tribunal Federal indeferiu a eficácia da autorização e determinou a suspensão cautelar imediata das operações."
      },
      {
        id: "EVD-CONF-010",
        type: "judicial_statute",
        rawMatch: "Portaria SPA/MF nº 827/2024",
        identifier: "Portaria 827/2024",
        claimText: "A operação está autorizada, plenamente constitucional e deferida sem qualquer restrição..."
      }
    );
    assert.equal(evaluation.verdict, "DIVERGÊNCIA DE TESE");
    assert.ok(evaluation.divergenceReason && evaluation.divergenceReason.length > 5);
  });
});

function makeBaseEvidenceLedger(itemOverrides = {}) {
  return {
    ledger_id: "UR-EVD-LEDGER-TEST01",
    plan_id: "UR-PLAN-TEST01",
    items: [
      {
        id: "EV-001",
        claim: "Observed regulatory intervention documented in primary filing.",
        claim_nature: "observed_fact",
        source_title: "Primary Regulatory Filing",
        url: "https://example.org/primary-filing",
        author_or_institution: "Federal Institute",
        publication_date: "2025-05-10",
        source_tier: "TIER_1",
        source_category: "primary",
        supporting_excerpt: "The institute recorded statistically significant outcomes.",
        origin_fingerprint: "federal-institute-2025",
        independent_from_peers: true,
        limitations: "Regional sample only.",
        confidence: "HIGH",
        entailment_checked: true,
        verification_status: "VERIFICADA",
        ...itemOverrides
      }
    ],
    triangulation_summary: {
      total_items: 1,
      distinct_urls: 1,
      distinct_independent_origins: 1,
      single_source_claims_count: 1,
      contradictions_count: 0
    }
  };
}

function makeBaseMultipolarReport(overrides = {}) {
  return {
    report_id: "UR-REP-MULTIPOLAR01",
    plan_id: "UR-PLAN-TEST01",
    mode: "MULTIPOLAR_EXCAVATION",
    generated_at: "2026-11-23T12:00:00Z",
    central_answer: "Multipolar comparison reveals regulatory divergence across jurisdictions outside US consensus.",
    key_findings: [
      {
        statement: "Brazilian and European regulators enforce stricter precautionary limits.",
        evidence_ids: ["EV-001"],
        confidence: "HIGH",
        ontological_type: "FATO",
        evidence_grade: "A"
      }
    ],
    evidence_citations: ["EV-001"],
    contradictions_and_dissent: [
      {
        topic: "Risk threshold",
        position_a: "US consensus favors voluntary labeling",
        position_b: "EU and Global South favor mandatory restrictions",
        resolution_or_status: "Divergent regulatory frameworks"
      }
    ],
    limitations_and_gaps: ["Long-term longitudinal data in Arabic sources remains sparse."],
    convergence_audit: {
      waves_executed: 2,
      verified_claims_count: 3,
      distinct_independent_origins: 4,
      unanswered_questions_count: 0,
      novelty_rate_last_wave: 0.1,
      converged: true,
      stop_reason: "Multipolar saturation across 4 jurisdictions."
    },
    conclusions: "Non-US jurisdictions and Global South data alter key risk conclusions.",
    references: [
      {
        ref_id: "EV-001",
        title: "Primary Regulatory Filing",
        url: "https://example.org/primary-filing",
        tier: "TIER_1",
        verification_status: "VERIFICADA"
      }
    ],
    clean_room_isolation: true,
    cui_bono_analysis: {
      who_sustains: ["Industry association"],
      who_profits: ["Large processors"],
      funding_and_conflicts: ["Disclosed trade funding"]
    },
    what_changes_outside_us: {
      summary: "Brazil, Germany, and Arabic public health bodies document stronger precautionary bans.",
      jurisdictions_covered: ["DE", "BR", "ARAB", "GLOBAL_SOUTH"],
      global_south_delta: "Global South studies highlight affordability and supply chain distortion."
    },
    hypothesis_verdicts: [
      { hypothesis_role: "DOMINANT", statement: "US view is complete", status: "WEAKENED", evidence_ids: ["EV-001"] },
      { hypothesis_role: "RIVAL_1", statement: "Commercial incentives bias US framing", status: "SUPPORTED", evidence_ids: ["EV-001"] },
      { hypothesis_role: "RIVAL_2", statement: "Global South data reveals omissions", status: "SUPPORTED", evidence_ids: ["EV-001"] }
    ],
    minority_steelman: "Critics emphasize observational confounding and socioeconomic variables before mandating bans.",
    ...overrides
  };
}

describe("Auditoria 2.3 SUPERUPGRADE - Portoes Multipolares, Small Web & Clean-Room", () => {
  it("Cenário 11: Estudo retratado (RETRACTED) marcado como VERIFICADA ou Grau A deve ser rejeitado", () => {
    const ledger = makeBaseEvidenceLedger({
      retraction_status: "RETRACTED",
      verification_status: "VERIFICADA",
      evidence_grade: "A",
      ontological_type: "FATO"
    });
    const res = auditEvidenceEpistemics(ledger);
    assert.equal(res.valid, false);
    assert.ok(res.epistemicViolations.some((v) => v.includes("retracted")));
  });

  it("Cenário 12: Fonte em idioma estrangeiro (de/ar) sem original_excerpt ou translated_excerpt deve falhar", () => {
    const ledgerMissingOriginal = makeBaseEvidenceLedger({
      excavation_stratum: "multipolar_local",
      jurisdiction: "DE",
      source_language: "de",
      original_excerpt: "",
      translated_excerpt: "German agency report translation."
    });
    const res = auditEvidenceEpistemics(ledgerMissingOriginal);
    assert.equal(res.valid, false);
    assert.ok(res.epistemicViolations.some((v) => v.includes("original_excerpt")));
  });

  it("Cenário 13: RELATO individual graduado como Grau A deve ser rejeitado pelo auditor", () => {
    const ledger = makeBaseEvidenceLedger({
      source_category: "small_web_archive",
      excavation_stratum: "small_web_archaeology",
      ontological_type: "RELATO",
      evidence_grade: "A"
    });
    const res = auditEvidenceEpistemics(ledger);
    assert.equal(res.valid, false);
    assert.ok(res.epistemicViolations.some((v) => v.includes("RELATO")));
  });

  it("Cenário 14: Relatório MULTIPOLAR_EXCAVATION sem delta fora dos EUA ou sem Steelman falha; completo passa", () => {
    const incomplete = makeBaseMultipolarReport({
      clean_room_isolation: false,
      what_changes_outside_us: {
        summary: "Only one country checked outside US.",
        jurisdictions_covered: ["DE"],
        global_south_delta: "Missing Global South."
      },
      minority_steelman: "Too short"
    });
    const badRes = auditMultipolarReport(incomplete);
    assert.equal(badRes.valid, false);
    assert.ok(badRes.multipolarViolations.length >= 2);

    const complete = makeBaseMultipolarReport();
    const goodRes = auditMultipolarReport(complete);
    assert.equal(goodRes.valid, true);
    assert.deepEqual(goodRes.schemaErrors, []);
    assert.deepEqual(goodRes.multipolarViolations, []);
  });

  it("Cenário 15: Orchestrate roteia para MULTIPOLAR_EXCAVATION válido e vault --clean-room isola memória sem tocar disco", async () => {
    const detected = detectResearchMode(
      "investigue em idiomas originais, small web e sul global os impactos de ultraprocessados"
    );
    assert.equal(detected.mode, "MULTIPOLAR_EXCAVATION");
    assert.equal(detected.workflowVariant, "multipolar-excavation");

    const plan = await buildResearchPlan(
      "investigue em idiomas originais, small web e sul global os impactos de ultraprocessados",
      { cleanRoom: true }
    );
    const schemaErrors = validateJsonAgainstSchema(plan, loadNamedSchema("research-plan"));
    assert.deepEqual(schemaErrors, []);
    assert.equal(plan.clean_room_isolation, true);
    assert.equal(plan.multipolar_config.include_arabic, true);
    assert.equal(plan.multipolar_config.include_global_south, true);

    const vaultExistedBefore = existsSync(resolve(__dirname, "../research/vault-index.json"));
    const vaultRes = searchVault("ultraprocessados", { cleanRoom: true });
    assert.equal(vaultRes.cleanRoomIsolation, true);
    assert.equal(vaultRes.skippedVaultLookup, true);
    assert.deepEqual(vaultRes.results, []);
    if (!vaultExistedBefore) {
      assert.equal(existsSync(resolve(__dirname, "../research/vault-index.json")), false);
    }
  });
});

describe("Auditoria 2.4 SUPERUPGRADE - Layer 9 /last30days Pulse & Epistemic Gates", () => {
  it("Cenário 16: social_pulse / realtime_pulse_30d RELATO graduado A ou B deve ser rejeitado", () => {
    for (const grade of ["A", "B"]) {
      const ledger = makeBaseEvidenceLedger({
        source_category: "social_pulse",
        excavation_stratum: "realtime_pulse_30d",
        ontological_type: "RELATO",
        evidence_grade: grade
      });
      const res = auditEvidenceEpistemics(ledger);
      assert.equal(res.valid, false, `grade ${grade} must be rejected`);
      assert.ok(res.epistemicViolations.some((v) => v.includes("RELATO")));
    }
    const capped = makeBaseEvidenceLedger({
      source_category: "social_pulse",
      excavation_stratum: "realtime_pulse_30d",
      ontological_type: "RELATO",
      evidence_grade: "C"
    });
    const cappedRes = auditEvidenceEpistemics(capped);
    assert.deepEqual(cappedRes.schemaErrors, []);
    assert.deepEqual(cappedRes.epistemicViolations, []);
    assert.equal(cappedRes.valid, true);
  });

  it("Cenário 17: relatório LAST30DAYS_PULSE sem pulse_summary ou com < 2 plataformas falha; completo passa", () => {
    const summary = {
      window_days: 30,
      platforms_covered: ["reddit", "polymarket", "hn"],
      total_items_audited: 120,
      slop_filtered_count: 14,
      cross_platform_consensus: "Reddit and HN converge on stability gains; Polymarket prices 62% odds."
    };
    const missing = auditPulseReport(makeBaseMultipolarReport({ mode: "LAST30DAYS_PULSE" }));
    assert.equal(missing.valid, false);

    const oneOnly = auditPulseReport(
      makeBaseMultipolarReport({
        mode: "LAST30DAYS_PULSE",
        pulse_summary: { ...summary, platforms_covered: ["reddit"] }
      })
    );
    assert.equal(oneOnly.valid, false);
    assert.ok(oneOnly.pulseViolations.some((v) => v.includes("2 distinct platforms")));

    const good = auditPulseReport(
      makeBaseMultipolarReport({ mode: "LAST30DAYS_PULSE", pulse_summary: summary })
    );
    assert.deepEqual(good.schemaErrors, []);
    assert.deepEqual(good.pulseViolations, []);
    assert.equal(good.valid, true);
  });

  it("Cenário 18: orchestrate roteia para LAST30DAYS_PULSE e emite plano válido no schema", async () => {
    const q = "o que estao falando nos ultimos 30 dias no reddit e polymarket sobre Claude Code vs Codex";
    const detected = detectResearchMode(q);
    assert.equal(detected.mode, "LAST30DAYS_PULSE");
    const plan = await buildResearchPlan(q, { cleanRoom: true });
    assert.deepEqual(validateJsonAgainstSchema(plan, loadNamedSchema("research-plan")), []);
    assert.equal(plan.mode, "LAST30DAYS_PULSE");
  });

  it("Cenário 19: bridge last30days diagnostica motor vendorizado, sem cookies e triagem com cap Grau C", async () => {
    const info = resolveLast30DaysEngine();
    assert.equal(info.installed, true);
    assert.equal(info.license, "MIT");

    if (info.python312Ready) {
      const res = runLast30DaysEngine(["--diagnose"], { noPersist: true });
      assert.equal(res.ok, true, res.stderr);
      assert.ok(res.commandArgs.includes("--no-browser-cookies"));
      assert.equal(res.parsedJson?.safe, true);
      assert.equal(res.parsedJson?.browser_cookies?.reads_values, false);
    }

    const payload = {
      reddit: [
        {
          title: "Field report after 3 weeks",
          url: "https://www.reddit.com/r/ClaudeAI/comments/abc/x/",
          text: "Measured 212ms p95 after upgrading to v2.1 on a 3 node cluster.",
          score: 99999,
          num_comments: 5000
        }
      ],
      x: [
        {
          title: "Thread",
          url: "https://x.com/someone/status/1",
          text: "Benchmarked both agents on my repo; resume flag saved 20 minutes.",
          likes: 100000
        }
      ],
      polymarket: [
        { title: "Will X ship by June?", url: "https://polymarket.com/event/x", text: "Odds 62% yes", probability: 0.62 }
      ],
      web: [
        {
          title: "Ultimate Guide 2026",
          url: "https://codegrepper.com/code-examples/foo",
          text: "In today's fast-paced digital landscape, let's dive deep."
        }
      ]
    };
    const out = await filterLast30DaysPayload(payload);
    assert.ok(out.triaged.stats.slopFilteredCount >= 1);
    assert.equal(out.triaged.stats.hasPredictionMarketSignal, true);
    for (const item of out.triaged.kept) {
      if (item.platform === "reddit" || item.platform === "x") {
        assert.equal(item.ontologicalType, "RELATO");
        assert.ok(!["A", "B"].includes(item.evidenceGrade));
      }
      if (item.platform === "polymarket") assert.equal(item.ontologicalType, "FATO");
    }
  });
});
