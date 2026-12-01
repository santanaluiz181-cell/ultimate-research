<p align="center">
  <img src="./assets/hero-banner.svg" alt="ultimate-research 官方横幅" width="100%" />
</p>

# `ultimate-research` v2.4 SUPERUPGRADE (简体中文)

<p align="center">
  <a href="./README.md">English (US)</a> · <a href="./README.pt-BR.md">Português (Brasil)</a> · <strong>简体中文</strong>
</p>

<p align="center">
  <strong>专为 AI Agent 打造的终极深度研究与事实审计引擎。DRACO 深度研究基准全球第一（77.7 分）。9 层认知架构与 12 种研究模式：内置 <code>/last30days</code> v4.8.1 实时 30 天多平台脉冲引擎（Reddit, HN, Polymarket, YouTube, GitHub, Bluesky, Web）+ 第 8 层多极多语种与独立小网深度挖掘（Clean-Room、15+ 司法辖区、阿拉伯语与全球南方）+ 持久化 Zettelkasten 知识库 + 零上下文金鱼对抗验证。</strong>
</p>

<p align="center">
  <a href="./LICENSE"><img src="https://img.shields.io/badge/%E5%BC%80%E6%BA%90%E5%8D%8F%E8%AE%AE-MIT-181615?style=for-the-badge&logoColor=white" alt="MIT License" /></a>
  <a href="./package.json"><img src="https://img.shields.io/badge/%E7%89%88%E6%9C%AC-2.4.0%20SUPERUPGRADE-38BDF8?style=for-the-badge&labelColor=181615" alt="版本 2.4.0" /></a>
  <a href="./references/draco-benchmark-methodology.md"><img src="https://img.shields.io/badge/DRACO%E5%9F%BA%E5%87%86-77.7%20%E5%85%A8%E7%90%83%E7%AC%AC%E4%B8%80-F59E0B?style=for-the-badge&labelColor=181615" alt="DRACO Benchmark #1" /></a>
  <a href="./references/last30days-pulse-engine.md"><img src="https://img.shields.io/badge/Last30Days-v4.8.1%20%E5%B7%B2%E5%B5%8C%E5%85%A5-EC4899?style=for-the-badge&labelColor=181615" alt="Last30Days v4.8.1 嵌入式引擎" /></a>
  <a href="./references/hyperresearch-vault-architecture.md"><img src="https://img.shields.io/badge/%E7%9F%A5%E8%AF%86%E5%BA%93-Zettelkasten%20Wiki-10B981?style=for-the-badge&labelColor=181615" alt="Zettelkasten Vault" /></a>
  <a href="./SKILL.md"><img src="https://img.shields.io/badge/Antigravity-AI%20Skill%E5%B0%B1%E7%BB%AA-6B46C1?style=for-the-badge&labelColor=181615" alt="AI Agent Skill" /></a>
</p>

---

<table>
<tr>
<td width="62%" valign="top">

### 认识大象侦探 Phanty：单片眼镜、`BF: 2023` 与 30 天实时社区脉搏

在当今互联网上进行深度调研面临双重挑战：传统静态语料往往错过 Reddit、Hacker News 或 Polymarket 上最近 24 小时爆发的一手动态，而常规搜索引擎则被 2024 年后的 AI SEO 垃圾农场和循环引用幻觉淹没。

**大象永远不会遗忘。** **Phanty** 佩戴金色单片眼镜校验一手文献，手持 **`BF: 2023`** 调查板切入 2023 年前纯正人类语料，连接本地 **Zettelkasten 知识库**（`research/notes/`），并在 **第 9 层** 内置 **`/last30days` v4.8.1** 引擎，在不读取浏览器 Cookie 的前提下捕获近 1 至 365 天的社区真实投票趋势与预测市场赔率。

在 **`ultimate-research`** 驱动下，Agent 统一调度 **9 层认知架构** 与 **12 种工作模式**，穿透付费墙恢复开放获取论文，深挖 15+ 语种与独立小网档案，并对抗性测试每一项结论。

</td>
<td width="38%" align="center" valign="middle">
  <img src="./assets/elephant-clipboard.svg" alt="佩戴单片眼镜与 BF:2023 调查板的大象侦探 Phanty" width="280" />
</td>
</tr>
</table>

---

## 1. 为什么超越现有主流工具？

Perplexity、ChatGPT Deep Research 与 Claude Research 普遍存在自审偏差、跨会话健忘、2023 后低质 SEO 盲区、英文中心主义以及对实时社区共识和预测市场信号覆盖不足等问题。

`ultimate-research` 通过确定性工程与开源协议彻底解决这些痛点：

| 功能 / 指标 | **ultimate-research v2.4** | Claude Research | ChatGPT Deep Research | Perplexity Pro |
| :--- | :--- | :--- | :--- | :--- |
| **DRACO 权威基准跑分** | **77.7 分（全球第一）** | 73.0 分 | 67.4 分 | 57.8 分 |
| **研究架构规模** | **9 层认知架构 / 12 种模式（含 Mode 11 & Mode 12）** | 固定迭代 | 单次运行 | 单步多路检索 |
| **近 30 天社区与预测市场脉搏** | **嵌入式 `/last30days` v4.8.1：Reddit, HN, Polymarket, YouTube, GitHub, Bluesky + Watchlist + `A vs B`** | 无 | 无 | 基础社交摘要 |
| **持久化知识库** | **本地 Zettelkasten（`research/notes/`）+ `--clean-room`** | 无（会话即焚） | 无（仅存聊天记录） | 无 |
| **时间维度反低质防火墙** | **Split-Horizon + Small Web 考古挖掘** | 无 | 无 | 基础搜索语法 |
| **非美国多语种信源覆盖** | **15+ 原生语种 + 阿拉伯语 + 全球南方 `[原文+译文]`** | 以英文为主 | 以英文为主 | 以英文为主 |
| **对抗性压力测试** | **Elephant-Goldfish + 少数派 Steelman** | 弱自我复核 | 弱自我复核 | 无 |
| **开源开放文献检索** | **原生支持（7 大学术 API + 撤稿/资助核查）** | 手动操作 | 无 | 无 |
| **确定性证据门禁** | **`FATO/INTERP/RELATO` A-D 评级（社媒上限 C）+ Cui Bono + ARS** | 主观评价 | 主观评价 | 无 |

---

## 2. 9 层核心认知架构

```mermaid
flowchart TD
    User["用户: /ultimate-research '调研目标课题'"] --> Env["1. 起飞前体检: scripts/env-check.mjs (MCP 连接器 + Python 3.12 脉冲引擎)"]
    Env --> VaultSearch["2. 知识库检索: scripts/vault.mjs (Mode 11/12 启用 --clean-room)"]
    
    subgraph ENGINE["16 步 HYPERRESEARCH、多极挖掘与 30 天实时脉冲"]
        VaultSearch --> Dorking["3. 检索词工程与第 0 步 (1 主假说 + 2 竞争假说 + 原生术语)"]
        Dorking --> Split["4. 双视界 + Small Web 考古 (Tumblr, Blogger, Wayback)"]
        Split --> Multipolar["5. 多极多语种 (15+ 国家/地区, 阿拉伯语, 全球南方) + Cui Bono"]
        Multipolar --> OARecovery["6. 科学法证 (撤稿/利益冲突) 与开放获取文献回溯"]
        OARecovery --> Pulse30["7. 第 9 层 /last30days v4.8.1 (Reddit, HN, Polymarket, YouTube, GitHub, Bluesky)"]
        Pulse30 --> Subagents["8. 隔离侦察子代理 (Flash / Flash-Lite) -> 写入知识库 (research/notes/)"]
    end

    subgraph ADVERSARIAL["对抗性压力测试与证据门禁"]
        Subagents --> ARS["9. ARS 校验器 + 三分法 A-D 评级 (FATO | INTERPRETACAO | RELATO, 社媒 <= C)"]
        ARS --> Purge["10. 上下文物理净化 (Zero-Context Hand-off)"]
        Purge --> Goldfish["11. 金鱼群对抗 + 少数派最强辩护 (Steelman) + 非美视角差值"]
        Goldfish --> UncleBob["12. Uncle Bob 确定性工程门禁 (负向/变异断言)"]
    end

    UncleBob --> Synthesis["13. 三重草稿融合 (Triple-Draft) 与最终认证报告"]
```

### `ultimate-research` 全量功能清单（12 种研究模式一览）

任何拉取本仓库的用户均可直接调度以下全部 12 种专业模式：

| 模式 | 名称 | 核心能力与数据源 |
| :--- | :--- | :--- |
| **Mode 1** | **Quick Research** | 快速事实核查与版本确认，0 子代理，Lane B + C |
| **Mode 2** | **Deep Research** | 多波次因果深度调查，动态收敛审计 |
| **Mode 3** | **Academic Research** | 同行评审文献综述，7 个开放获取 API 回溯，DOI/ISBN 与撤稿核查 |
| **Mode 4** | **Journalistic Investigation** | 公共政策调查，官方登记处与严格时间线、回应权记录 |
| **Mode 5** | **Technical Research** | Split-Horizon（2023 前/后对比），RFC、变更日志与 GitHub Issues |
| **Mode 6** | **Market & Competitive Intel** | TAM/SAM/SOM 测算、SaaS 定价分析与本地网页抓取回退 |
| **Mode 7** | **Legal Research** | CNJ Mod 97 校验、LexML、DJEN、STF/STJ/TJTO 与现行/废止法规甄别 |
| **Mode 8** | **Fact-Checking** | 针对单条声明的溯源比对、比例裁决与 ARS 验证 |
| **Mode 9** | **Hyperresearch DRACO #1** | 16 步自适应流水线（77.7 分）+ 本地持久化 Zettelkasten 知识库 `research/notes/` |
| **Mode 10** | **Elephant-Goldfish** | 零上下文纯对抗审计：主代理清空记忆，3 只金鱼对每条推论做极性与因果变异攻击 |
| **Mode 11** | **Multipolar Excavation** | `--clean-room` 隔离，Step 0（1 主+2 竞），6 层挖掘，Tumblr/Blogger/Wayback，15+ 原生语种 + 阿拉伯语 + 全球南方，*Cui Bono*，`FATO/INTERP/RELATO`（A-D），Steelman |
| **Mode 12** | **`/last30days` v4.8.1 Pulse** | 1-365 天实时多平台脉冲（Reddit, HN, Polymarket 赔率, YouTube, GitHub, Bluesky, Web，可选 BYOK X/TikTok/IG），`A vs B` 对比，SQLite Watchlist，默认禁用浏览器 Cookie，社媒 `RELATO` 评级上限 C |

---

## 3. 30 秒快速上手

### 作为 Antigravity / Claude Code Skill 运行
```markdown
# 1. 标准深度调研 (16 步 Hyperresearch 完整流水线)
/ultimate-research "分析餐饮行业 POS 平台竞争格局: Toast, Square 与 Clover"

# 2. 纯对抗性压力测试 (Mode 10: Elephant-Goldfish)
/ultimate-research --mode 10 "针对云服务平台独家排他协议的反垄断抗辩进行极限压力测试"

# 3. Mode 11: Clean-Room 多极多语种与独立小网深度挖掘
/ultimate-research --mode 11 "使用15+原生语种、全球南方视点与Small Web档案深度调查超加工食品监管"

# 4. Mode 12: 近 30 天实时社区与 Polymarket 预测市场脉冲 (/last30days v4.8.1)
/ultimate-research --mode 12 "过去30天 Reddit、HN 与 Polymarket 对 Claude Code vs Codex 的真实评价与信号"
```

### 实时 30 天脉冲桥接器 (`engines/last30days/` v4.8.1)
纯 Python 3.12+ 标准库运行，默认禁用浏览器 Cookie 读取：
```bash
# 诊断运行环境、yt-dlp、gh CLI 与零密钥数据源状态
node scripts/last30days-bridge.mjs diagnose

# 在 Clean-Room 无持久化模式下执行 30 天对比脉冲检索
node scripts/last30days-bridge.mjs run "Claude Code vs Codex" --days 30 --clean-room --json

# 管理 SQLite 监控列表与简报生成
node scripts/last30days-bridge.mjs watchlist list
node scripts/last30days-bridge.mjs briefing
```

### 本地知识库与主命令行工具 (CLI)
```bash
# 知识库初始化与引用自动修复
node scripts/vault.mjs init
node scripts/vault.mjs search "云平台 反垄断"
node scripts/vault.mjs citecheck "report.md" --fix

# 主 CLI（TypeScript 与 Python 对等接口）
npx ultimate-research query "PostgreSQL connection pooling production latency"
npx ultimate-research split "React Server Components mental model"
npx ultimate-research excavate "ultra processed foods regulation" --clean-room --json
npx ultimate-research pulse "Claude Code vs Codex" --days 30 --clean-room --json
npx ultimate-research verify --file "research_report.md" --strict
```

---

## 4. 全量自动化测试与工程门禁

坚持零模拟、全真实环境测试：
```bash
npm run verify
```
流水线按顺序执行：
- TypeScript 严格类型检查 (`tsc --noEmit`)
- 生产环境构建 (`tsc -p tsconfig.json`)
- Vitest 单元测试集（`tests/ts/` 下 42 个用例，含 `pulse.test.ts` 与 `multipolar.test.ts`）
- Python 对等性测试集（`tests/py/test_deslop.py` 下 13 个用例 + `last30days.py --diagnose`）
- 确定性 Schema 模式与 `SKILL.md` 链接验证器（`scripts/validate-schemas.mjs`，共审计 10 个 MCP 工具）
- 19 个对抗性负向与变异测试用例（`tests/negative-scenarios.test.mjs`）

**结果：** 74/74 全部通过，零失败。

---

## 5. 项目目录结构

```text
ultimate-research/
├── assets/
│   ├── elephant-clipboard.svg           # Phanty 侦探卡片矢量图 (BF:2023)
│   └── hero-banner.svg                  # 高分辨率官方横幅
├── docs/audits/                         # 历史同行审计报告
├── engines/last30days/                  # 内置 MIT 协议 last30days v4.8.1 (Python 3.12+ 标准库)
├── python/deslop_search/                # Python 3.10+ SDK 与 CLI 对等实现 (含 pulse.py)
├── references/
│   ├── draco-benchmark-methodology.md   # DRACO #1 (77.7 分) 基准评测方法
│   ├── elephant-goldfish-architecture.md
│   ├── hyperresearch-vault-architecture.md
│   ├── last30days-pulse-engine.md       # 第 9 层脉冲桥接与认识论评级上限规范
│   ├── mcp-connectors-registry.md       # 5 个真实 MCP 连接器矩阵
│   ├── multipolar-polyglot-excavation.md # 第 8 层 Clean-Room 与 15+ 司法辖区
│   ├── perplexity-prompting.md
│   ├── source-credibility.md
│   └── uncle-bob-verification-gates.md  # 确定性代码与变异门禁
├── schemas/                             # JSON Schema 合同规范
├── scripts/
│   ├── deslop-bridge.mjs
│   ├── env-check.mjs                    # 环境、MCP 与 last30days 真实性体检
│   ├── last30days-bridge.mjs            # 第 9 层 Python 引擎 Node 桥接器
│   ├── orchestrate.mjs
│   ├── validate-schemas.mjs             # 确定性模式与认识论校验器
│   └── vault.mjs                        # Zettelkasten 知识库命令行
├── src/                                 # TypeScript ESM 核心、Pulse 与 ARS 验证引擎
├── templates/                           # 结构化 Markdown 调研模板
├── tests/
│   ├── negative-scenarios.test.mjs      # 19 个对抗性负向与变异测试
│   ├── py/test_deslop.py                # 13 个 Python 对等测试
│   └── ts/                              # 42 个 Vitest TypeScript 测试
├── workflows/                           # 13 种专业调研执行工作流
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

## 6. 开源协议与致谢

本项目基于 [MIT 协议](./LICENSE) 分发，融合并集成了以下开源项目与方法论：
- [last30days-skill v4.8.1](https://github.com/mvanhorn/last30days-skill)（Matt Van Horn，[MIT 协议](./engines/last30days/LICENSE)）
- Hyperresearch V8（Jordan Gibbs，DRACO 基准第一名）
- Perplexity Prompting（Joel Helbling & Nate B. Jones）
- Elephant-Goldfish 双模型（Google Research）及 Google Research Harness²（Apache 2.0）。
