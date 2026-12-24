import {
  BUILTIN_GLOSSARIES,
  SCENARIO_PRESET_TECH_DOCS,
  SCENARIO_PRESET_ACADEMIC,
  GLOBAL_KEY,
  parseGlossaryText,
  serializeGlossaryTerms,
  resolveActiveGlossary,
  resolveScenarioPrompt,
  formatGlossaryForPrompt,
} from "./index";
import { buildSystemPrompt, buildSubtitleSystemPrompt } from "../core/prompt/PromptBuilder";

describe("glossary and scenario presets", () => {
  test("parseGlossaryText parses multiple delimiters and deduplicates", () => {
    const terms = parseGlossaryText(
      [
        "# comment",
        "Zero-shot => 零样本",
        "Hydration = 水合",
        "Token, Token",
        "zero-shot => duplicate",
        "invalid line",
      ].join("\n")
    );
    expect(terms).toEqual([
      { source: "Zero-shot", target: "零样本" },
      { source: "Hydration", target: "水合" },
      { source: "Token", target: "Token" },
    ]);
    expect(serializeGlossaryTerms(terms)).toBe(
      "Zero-shot => 零样本\nHydration => 水合\nToken => Token"
    );
  });

  test("resolveActiveGlossary supports per-site override and global fallback", () => {
    const setting = {
      activeGlossaryId: "builtin-tech-docs",
      glossaries: [
        { id: "custom-1", name: "My Terms", terms: [{ source: "Foo", target: "巴" }] },
      ],
    };

    expect(
      resolveActiveGlossary({ rule: { glossaryId: GLOBAL_KEY }, setting })?.id
    ).toBe("builtin-tech-docs");
    expect(
      resolveActiveGlossary({ rule: { glossaryId: "custom-1" }, setting })?.id
    ).toBe("custom-1");
    expect(
      resolveActiveGlossary({ rule: { glossaryId: "" }, setting })
    ).toBeNull();
  });

  test("resolveScenarioPrompt supports per-site override and global fallback", () => {
    const setting = { activeScenarioPreset: SCENARIO_PRESET_TECH_DOCS };
    expect(
      resolveScenarioPrompt({ rule: { scenarioPreset: GLOBAL_KEY }, setting })
    ).toContain("Software engineering");
    expect(
      resolveScenarioPrompt({
        rule: { scenarioPreset: SCENARIO_PRESET_ACADEMIC },
        setting,
      })
    ).toContain("Academic research paper");
    expect(
      resolveScenarioPrompt({ rule: { scenarioPreset: "" }, setting })
    ).toBe("");
  });

  test("formatGlossaryForPrompt formats entries and filters large glossaries", () => {
    const smallFormatted = formatGlossaryForPrompt(BUILTIN_GLOSSARIES[0], [
      "React Hook and Hydration",
    ]);
    expect(smallFormatted).toContain("- Hook => Hook");
    expect(smallFormatted).toContain("- Hydration => 水合");

    const largeGlossary = {
      id: "large",
      name: "Large",
      terms: Array.from({ length: 20 }, (_, i) => ({
        source: `Term${i}`,
        target: `术语${i}`,
      })),
    };
    const filtered = formatGlossaryForPrompt(largeGlossary, [
      "This text only mentions Term7.",
    ]);
    expect(filtered).toContain("- Term7 => 术语7");
    expect(filtered).not.toContain("- Term0 => 术语0");
  });

  test("PromptBuilder injects glossary and scenarioPrompt cleanly", () => {
    const withPlaceholder = buildSystemPrompt({
      systemPrompt: "Translate to {{toLang}}.\n{{glossary}}",
      tone: "",
      glossary: "Terminology glossary:\n- Hook => Hook",
      scenarioPrompt: "Domain: Tech Docs.",
      from: "en",
      to: "zh-CN",
      fromLang: "English",
      toLang: "Chinese",
      texts: ["Hello"],
      docInfo: {},
    });
    expect(withPlaceholder).toContain("Terminology glossary:\n- Hook => Hook");
    expect(withPlaceholder).toContain("Domain: Tech Docs.");

    const withoutPlaceholder = buildSubtitleSystemPrompt({
      subtitlePrompt: "Translate subtitles.",
      tone: "",
      glossary: "Terminology glossary:\n- Baseline => 基线",
      scenarioPrompt: "Domain: Academic.",
      from: "en",
      to: "zh-CN",
      fromLang: "English",
      toLang: "Chinese",
      docInfo: {},
    });
    expect(withoutPlaceholder).toContain("Domain: Academic.");
    expect(withoutPlaceholder).toContain("Terminology glossary:\n- Baseline => 基线");
  });
});
