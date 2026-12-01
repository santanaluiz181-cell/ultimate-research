# Camada 9: Pulso em Tempo Real dos Ultimos 30 Dias (`last30days-pulse-engine`)

**Versao:** v2.4.0 (SUPERUPGRADE)
**Modo Correspondente:** `MODE 12: LAST30DAYS PULSE` (`LAST30DAYS_PULSE`)
**Motor Embutido (MIT):** `mvanhorn/last30days-skill` v4.8.1 em [`engines/last30days/`](../engines/last30days/UPSTREAM_VERSION.json) (Python 3.12+ stdlib puro, zero dependencias pip)
**Bridge & Triagem:** [`scripts/last30days-bridge.mjs`](../scripts/last30days-bridge.mjs) + `src/pulse.ts` / `python/deslop_search/pulse.py`

---

## 1. O Que a Camada 9 Acrescenta ao `ultimate-research`
Enquanto as Camadas 1-8 dominam documentacao primaria, papers cientificos, jurisprudencia, arquivos pre-2023 e escavacao multipolar em 15+ paises, temas quentes dos **ultimos 7 a 30 dias** (lancamentos de software, crises, sentimento de usuarios, apostas de mercado e comparativos `A vs B`) nascem primeiro em discussoes vivas.

A **Camada 9** embute o motor **`/last30days` v4.8.1** sem bloat (sem midias de exemplo ou fixtures pesadas) e passa **100% dos itens coletados** pelo nosso firewall anti-slop (`SlopClassifier`) e pelas travas epistemicas (`FATO | INTERPRETACAO | RELATO`, Graus `A-D` e `Elephant-Goldfish`).

---

## 2. Matriz de Fontes: Zero-Key (Gratis) vs BYOK Opcional

| Grupo | Fontes | Requisito | Status Epistemico Padrao |
| :--- | :--- | :--- | :--- |
| **Zero-Key (Ativo de Fabrica)** | Reddit (JSON publico + enriquecimento de upvotes/comentarios), Hacker News (Algolia), Polymarket (Gamma odds reais), YouTube (`yt-dlp` busca + transcricoes), GitHub (`gh` / API), Bluesky, arXiv, dev.to, V2EX, Juejin, Keyless Web | **Nenhuma chave paga** | Social/Forum = `RELATO` (teto **Grau C**); Polymarket = `FATO` (probabilidade de mercado); GitHub/arXiv = `FATO` |
| **BYOK Opcional (Nunca Simulado)** | X/Twitter (`X_BEARER_TOKEN` / `XAI_API_KEY`), TikTok & Instagram (`SCRAPECREATORS_API_KEY`), Brave, Perplexity, OpenAI, OpenRouter, LinkedIn/Deepline | Variavel de ambiente do operador | Mesmo teto epistemico (`RELATO` max Grau C); se ausente, reportar honestamente via `diagnose` |

---

## 3. Capacidades Herdadas e Otimizadas
1. **Janela Configuravel (`--days N`):** Padrao 30 dias (`1..365`), perfis `--quick`, padrao ou `--deep`.
2. **Modo Comparativo Automatico (`A vs B`):** Detecta `" vs "` / `" versus "` e organiza matriz lado a lado por plataforma + veredito baseado em evidencia real.
3. **Sinais de Mercado, Contratacao & Patentes:** Odds reais do **Polymarket**, `--hiring-signals` e `--competitors` (veja [`engines/last30days/references/hiring-signals.md`](../engines/last30days/references/hiring-signals.md), [`patent-signals.md`](../engines/last30days/references/patent-signals.md) e [`competitors.md`](../engines/last30days/references/competitors.md)).
4. **Watchlist SQLite & Briefings Recorrentes:** `node scripts/last30days-bridge.mjs watchlist add/list/run-all` e `briefing` para monitorar temas continuamente.
5. **Relatorios HTML Compartilhaveis:** `--emit html` usando o renderizador local (veja [`engines/last30days/references/save-html-brief.md`](../engines/last30days/references/save-html-brief.md)).

---

## 4. Guardrails Inviolaveis de Privacidade e Epistemologia
1. **Zero Cookie Silencioso:** A bridge injeta `--no-browser-cookies` por padrao em TODA execucao. Cookies de navegador nunca sao lidos sem opt-in explicito do operador.
2. **Isolamento Clean-Room (`--clean-room`):** Quando ativo (e em testes), injeta `--no-research-persistence` e `LAST30DAYS_MEMORY_DIR=""` para nunca gravar em `~/Documents/Last30Days`.
3. **Filtro Anti-Slop + Teto Ontologico:** Posts de Reddit, X, YouTube, TikTok, Instagram e Bluesky sao classificados por `triagePulseItems` (`SlopClassifier`) e **jamais recebem Grau A ou B sozinhos** (teto estrito `RELATO` = Grau `C`). Para subir a `FATO` Grau `A`, e obrigatorio cruzar com fontes primarias (changelogs, papers, contratos, orgaos oficiais).
4. **Probabilidade != Certeza:** Odds do Polymarket sao registradas como consenso ponderado por capital (`FATO` de preco de mercado), nunca como confirmacao de evento futuro.
