# Workflow: Mode 12 - Last30Days Real-Time Multi-Platform Pulse

Playbook operacional para capturar o pulso vivo dos **ultimos 30 dias** (ou janela configuravel `--days N`) em Reddit, Hacker News, Polymarket, YouTube, GitHub, Bluesky, Web e fontes sociais BYOK, filtrando ruido de SEO e validando contra fontes primarias.

Referencia normativa: [`references/last30days-pulse-engine.md`](../references/last30days-pulse-engine.md)

---

## 1. Pre-Voo e Diagnostico Real (Zero Chute)

1. **Inspecionar Ambiente e Motor Embutido:**
   ```bash
   node scripts/env-check.mjs
   node scripts/last30days-bridge.mjs diagnose
   ```
2. **Gerar Plano do Modo 12 (`LAST30DAYS_PULSE`):**
   ```bash
   node scripts/orchestrate.mjs plan "<tema ou A vs B>" --mode LAST30DAYS_PULSE --days 30
   node dist/cli.js pulse "<tema ou A vs B>" --days 30 --json
   ```

---

## 2. Coleta Multi-Plataforma + Triagem Anti-Slop

Execute a bridge segura (`--no-browser-cookies` sempre ativo por padrao):

```bash
# Modo rapido com triagem Anti-Slop + Graus A-D automaticos
node scripts/last30days-bridge.mjs run "<tema>" --days 30 --quick --deslop

# Modo profundo Clean-Room (sem gravar em ~/Documents/Last30Days)
node scripts/last30days-bridge.mjs run "<tema>" --days 30 --deep --clean-room --deslop

# Comparativo A vs B ou Inteligencia Competitiva / Contratacao
node scripts/last30days-bridge.mjs run "Claude Code vs Codex" --days 30 --competitors --hiring-signals --deslop
```

Para monitoramento continuo (Watchlist & Briefing):
```bash
node scripts/last30days-bridge.mjs watchlist list
node scripts/last30days-bridge.mjs watchlist add "<tema>"
node scripts/last30days-bridge.mjs briefing
```

---

## 3. Aterrissagem Epistemica (O Que Diferencia o `ultimate-research`)

1. **Triagem Obrigatoria (`triagePulseItems`):** Todo item coletado passa pelo `SlopClassifier`. Spam de SEO/IA e descartado antes da sintese; posts sociais ficam travados em `RELATO` (teto **Grau C**).
2. **Confronto com Fonte Primaria (Subquestao SQ-04):** Para qualquer alegacao material viral (ex.: bug critico, mudanca de preco, anuncio corporativo), valide contra changelog oficial, repo GitHub, paper ou documento regulatorio antes de promove-la a `FATO`.
3. **Ingestao no Cofre & Validacao:**
   - Salve achados duraveis via `node scripts/vault.mjs store` (exceto em `--clean-room`).
   - Valide o relatorio JSON via:
     ```bash
     node scripts/validate-schemas.mjs report-pulse path/to/final-report.json
     ```
4. **Estresse Adversarial Opcional:** Para decisoes criticas, submeta o rascunho ao **Mode 10 (Elephant-Goldfish)** antes de entregar.

---

## 4. Estrutura de Entrega

1. **Pulso Executivo (Ultimos N Dias):** Consenso multi-plataforma + o que mudou recentemente.
2. **Termometro por Plataforma:** Reddit (upvotes/comentarios reais), Hacker News, YouTube, GitHub, Bluesky e **Polymarket** (odds quando aplicavel).
3. **Comparativo `A vs B`** (quando comparativo): tabela de forcas, fraquezas e veredito grounded.
4. **Hype vs. Realidade (Filtro Anti-Slop + Fonte Primaria):** O que tem prova primaria (`FATO` A/B) vs. percepcao de comunidade (`RELATO` C) vs. ruido descartado (`D`).
5. **Fontes Datadas e Auditadas** com URLs diretas e metricas reais de engajamento.
