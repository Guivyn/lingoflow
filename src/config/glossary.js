/**
 * @file glossary.js
 * @description 专业术语表（Glossary）与场景 Prompt 预设配置及格式化工具。
 */

import { GLOBAL_KEY } from "./rules";

export const SCENARIO_PRESET_NONE = "";
export const SCENARIO_PRESET_TECH_DOCS = "tech-docs";
export const SCENARIO_PRESET_ACADEMIC = "academic-paper";
export const SCENARIO_PRESET_FINANCE = "finance";

/**
 * 内置场景 Prompt 预设：按领域注入翻译风格与专有名词保护约束。
 */
export const SCENARIO_PRESETS = [
  {
    id: SCENARIO_PRESET_NONE,
    nameKey: "scenario_preset_none",
    name: "Default",
    prompt: "",
  },
  {
    id: SCENARIO_PRESET_TECH_DOCS,
    nameKey: "scenario_preset_tech_docs",
    name: "Tech Docs",
    prompt:
      "Domain: Software engineering & technical documentation. Keep code identifiers, CLI flags, API names, package names, and file paths untranslated. Use concise, idiomatic technical terminology.",
  },
  {
    id: SCENARIO_PRESET_ACADEMIC,
    nameKey: "scenario_preset_academic",
    name: "Academic Paper",
    prompt:
      "Domain: Academic research paper. Use formal, precise scholarly language. Preserve citations, mathematical symbols, variable names, and standard benchmark/model names.",
  },
  {
    id: SCENARIO_PRESET_FINANCE,
    nameKey: "scenario_preset_finance",
    name: "Finance & Markets",
    prompt:
      "Domain: Finance, economics, and capital markets. Use standard financial terminology and a neutral analytical tone. Preserve ticker symbols, currency codes, and numerical precision.",
  },
];

/**
 * 内置领域示例术语表（只读预设，用户可直接使用或新建自定义术语表）。
 */
export const BUILTIN_GLOSSARIES = [
  {
    id: "builtin-tech-docs",
    builtin: true,
    nameKey: "glossary_builtin_tech",
    name: "Tech Docs (Built-in)",
    terms: [
      { source: "Hook", target: "Hook" },
      { source: "Middleware", target: "中间件" },
      { source: "Token", target: "Token" },
      { source: "Hydration", target: "水合" },
      { source: "Tree-shaking", target: "Tree-shaking" },
      { source: "Service Worker", target: "Service Worker" },
    ],
  },
  {
    id: "builtin-academic",
    builtin: true,
    nameKey: "glossary_builtin_academic",
    name: "Academic Paper (Built-in)",
    terms: [
      { source: "Ablation study", target: "消融实验" },
      { source: "Baseline", target: "基线" },
      { source: "Benchmark", target: "基准测试" },
      { source: "Fine-tuning", target: "微调" },
      { source: "Zero-shot", target: "零样本" },
      { source: "Latent space", target: "潜在空间" },
    ],
  },
  {
    id: "builtin-finance",
    builtin: true,
    nameKey: "glossary_builtin_finance",
    name: "Finance & Markets (Built-in)",
    terms: [
      { source: "Basis point", target: "基点" },
      { source: "Free cash flow", target: "自由现金流" },
      { source: "Market cap", target: "市值" },
      { source: "Yield curve", target: "收益率曲线" },
      { source: "Short squeeze", target: "轧空" },
      { source: "Drawdown", target: "回撤" },
    ],
  },
];

export const MAX_GLOSSARY_TERMS_IN_PROMPT = 50;

/**
 * 将用户输入的纯文本（每行 `源词 => 译词`、`源词 = 译词` 或 `源词, 译词`）解析为术语数组。
 */
export function parseGlossaryText(text = "") {
  const lines = String(text || "").split(/\r?\n/);
  const terms = [];
  const seen = new Set();

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;

    let parts = null;
    if (line.includes("=>")) {
      parts = line.split("=>");
    } else if (line.includes("=")) {
      parts = line.split("=");
    } else if (line.includes("\t")) {
      parts = line.split("\t");
    } else if (line.includes(",")) {
      parts = line.split(",");
    }

    if (!parts || parts.length < 2) continue;
    const source = parts[0].trim();
    const target = parts.slice(1).join("=").trim();
    if (!source || !target) continue;

    const dedupeKey = source.toLowerCase();
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);
    terms.push({ source, target });
  }

  return terms;
}

/**
 * 将术语数组序列化为可读的多行文本，便于在设置面板编辑。
 */
export function serializeGlossaryTerms(terms = []) {
  return (Array.isArray(terms) ? terms : [])
    .filter((item) => item?.source && item?.target)
    .map((item) => `${item.source} => ${item.target}`)
    .join("\n");
}

/**
 * 合并内置术语表与用户自定义术语表。
 */
export function getAllGlossaries(userGlossaries = []) {
  const custom = Array.isArray(userGlossaries)
    ? userGlossaries.filter((g) => g && g.id && g.name)
    : [];
  return [...BUILTIN_GLOSSARIES, ...custom];
}

/**
 * 依据当前网站规则与全局设置，解析生效的术语表对象。
 */
export function resolveActiveGlossary({ rule = {}, setting = {} } = {}) {
  const ruleGlossaryId = rule?.glossaryId;
  const targetId =
    ruleGlossaryId === undefined || ruleGlossaryId === GLOBAL_KEY
      ? setting?.activeGlossaryId || ""
      : ruleGlossaryId;

  if (!targetId) return null;
  return getAllGlossaries(setting?.glossaries).find((g) => g.id === targetId) || null;
}

/**
 * 依据当前网站规则与全局设置，解析生效的场景 Prompt 文本。
 */
export function resolveScenarioPrompt({ rule = {}, setting = {} } = {}) {
  const rulePreset = rule?.scenarioPreset;
  const presetId =
    rulePreset === undefined || rulePreset === GLOBAL_KEY
      ? setting?.activeScenarioPreset || ""
      : rulePreset;

  if (!presetId) return "";
  const preset = SCENARIO_PRESETS.find((item) => item.id === presetId);
  return preset?.prompt || "";
}

/**
 * 将术语表格式化为注入 Prompt 的紧凑约束文本。
 * 当传入 texts 且术语表较大时，优先只注入文本中实际出现的术语以节省 Token。
 */
export function formatGlossaryForPrompt(glossary, texts = []) {
  const terms = Array.isArray(glossary?.terms) ? glossary.terms : [];
  if (terms.length === 0) return "";

  let selected = terms;
  const joinedText = Array.isArray(texts)
    ? texts.filter(Boolean).join("\n").toLowerCase()
    : String(texts || "").toLowerCase();

  if (joinedText && terms.length > 15) {
    const matched = terms.filter((t) =>
      joinedText.includes(String(t.source || "").toLowerCase())
    );
    if (matched.length > 0) {
      selected = matched;
    } else {
      return "";
    }
  }

  const lines = selected
    .slice(0, MAX_GLOSSARY_TERMS_IN_PROMPT)
    .map((t) => `- ${t.source} => ${t.target}`);

  if (lines.length === 0) return "";
  return `Terminology glossary (follow strictly when these terms appear):\n${lines.join("\n")}`;
}
