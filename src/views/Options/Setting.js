import { useState } from "react";
import { CACHE_LIMITS } from "../../core/storage/constraints";
import {
  Box,
  AdvancedSettings,
  PageHeading,
  Button,
  Switch,
  SegmentedControl,
  Input,
  Link,
  MenuItem,
  Select,
  SettingRow,
  SettingSection,
  ShortcutInput,
  Stack,
  ValidationInput,
} from "../../ui";
import { useSetting } from "../../hooks/Setting";
import { useI18n } from "../../hooks/I18n";
import { useAlert } from "../../hooks/Alert";
import { isExt } from "../../libs/client";

import {
  TRANS_NEWLINE_LENGTH,
  DEFAULT_CACHE_TIMEOUT,
  OPT_LANGDETECTOR_ALL,
  OPT_SHORTCUT_TRANSLATE,
  OPT_SHORTCUT_TRANSONLY,
  OPT_SHORTCUT_STYLE,
  OPT_SHORTCUT_POPUP,
  OPT_SHORTCUT_SETTING,
  DEFAULT_BLACKLIST,
  DEFAULT_CSPLIST,
  DEFAULT_ORILIST,
  MSG_CONTEXT_MENUS,
  MSG_UPDATE_CSP,
  DEFAULT_HTTP_TIMEOUT,
  SCENARIO_PRESETS,
  getAllGlossaries,
  parseGlossaryText,
} from "../../config";
import { useShortcut } from "../../hooks/Shortcut";
import { useRules } from "../../hooks/Rules";
import { browser } from "../../libs/browser";
import { useFab } from "../../hooks/Fab";
import { sendBgMsg } from "../../libs/msg";
import { appLog, LogLevel } from "../../libs/log";
import LanguageSettings from "./LanguageSettings";
import { tryClearCaches, DEFAULT_CACHE_MAX_ENTRIES } from "../../libs/cache";

/**
 * 包装单个快捷键录入表单项组件
 */
function ShortcutItem({ action, label }) {
  const { shortcut, setShortcut } = useShortcut(action);
  return (
    <ShortcutInput value={shortcut} onChange={setShortcut} label={label} />
  );
}

/**
 * 基本查词/运行设置中心页面 (Settings)
 */
export default function Settings({ section = "general" }) {
  const i18n = useI18n();
  const { setting, updateSetting } = useSetting();
  const alert = useAlert();
  const { fab, updateFab } = useFab();
  const { list, put } = useRules();
  const defaultRule = list.find((item) => item.pattern === "*");

  // 基础表单输入状态更改回调
  const handleChange = (e) => {
    e.preventDefault();
    const { name, value } = e.target;

    // 特定联动：若是浏览器扩展模式，且修改了右键菜单或CSP规则列表，立即向后台 content script / background 发送同步消息
    switch (name) {
      case "contextMenuType":
        isExt && sendBgMsg(MSG_CONTEXT_MENUS, value);
        break;
      case "csplist":
        isExt && sendBgMsg(MSG_UPDATE_CSP, { csplist: value });
        break;
      case "orilist":
        isExt && sendBgMsg(MSG_UPDATE_CSP, { orilist: value });
        break;
      default:
    }
    updateSetting({
      [name]: value,
    });
  };

  const [newGlossaryName, setNewGlossaryName] = useState("");
  const [newGlossaryText, setNewGlossaryText] = useState("");

  // 清除本地网络请求翻译缓存
  const handleClearCache = async () => {
    try {
      await tryClearCaches();
      alert.success(i18n("clear_success"));
    } catch (err) {
      appLog("clear cache", err);
      alert.error(i18n("cache_clear_failed", "缓存清理失败，请重试"));
    }
  };

  // 解构当前基础查词偏好设置
  const {
    minLength,
    maxLength,
    clearCache,
    cacheMaxAge = DEFAULT_CACHE_TIMEOUT,
    cacheMaxEntries = DEFAULT_CACHE_MAX_ENTRIES,
    newlineLength = TRANS_NEWLINE_LENGTH,
    httpTimeout = DEFAULT_HTTP_TIMEOUT,
    contextMenuType = 1,
    touchModes = [2],
    blacklist = DEFAULT_BLACKLIST.join(",\n"),
    csplist = DEFAULT_CSPLIST.join(",\n"),
    orilist = DEFAULT_ORILIST.join(",\n"),
    transInterval = 100,
    langDetector = "-",
    logLevel = 1,
    glossaries = [],
    activeGlossaryId = "",
    activeScenarioPreset = "",
    preInit = true,
  } = setting;

  const allGlossaries = getAllGlossaries(glossaries);

  const handleSaveCustomGlossary = () => {
    const trimmedName = newGlossaryName.trim();
    const parsedTerms = parseGlossaryText(newGlossaryText);
    if (!trimmedName || parsedTerms.length === 0) {
      alert.warning(
        i18n(
          "glossary_invalid_input",
          "请填写术语表名称，并按「原文 => 译文」格式至少输入一条术语"
        )
      );
      return;
    }
    const id = `custom-${Date.now()}`;
    const nextGlossaries = [
      ...(Array.isArray(glossaries) ? glossaries : []),
      { id, name: trimmedName, terms: parsedTerms },
    ];
    updateSetting({
      glossaries: nextGlossaries,
      activeGlossaryId: id,
    });
    setNewGlossaryName("");
    setNewGlossaryText("");
    alert.success(i18n("glossary_saved", "已保存并启用术语表"));
  };

  const handleDeleteCustomGlossary = (id) => {
    const nextGlossaries = (Array.isArray(glossaries) ? glossaries : []).filter(
      (item) => item.id !== id
    );
    updateSetting({
      glossaries: nextGlossaries,
      ...(activeGlossaryId === id ? { activeGlossaryId: "" } : {}),
    });
  };
  // 解构 FAB 悬浮球的显隐状态及点击后的默认交互行为
  const {
    isHide = false,
    fabClickAction = 0,
    hideExceptionList = "",
  } = fab || {};

  return (
    <Box>
      <Stack spacing={3}>
        {section === "data" ? (
          <>
            <PageHeading
              title={i18n("data_settings", "数据与缓存")}
              description={i18n(
                "data_settings_help",
                "管理网站例外与本地翻译缓存。"
              )}
            />
            <SettingSection title={i18n("website_rules", "网站例外")}>
              <SettingRow
                title={i18n("fab_exception_list")}
                description={i18n("fab_exception_list_helper")}
                align="start"
                controlMinWidth={420}
                controlMaxWidth="100%"
              >
                <Input
                  fullWidth
                  variant="standard"
                  multiline
                  maxRows={10}
                  name="hideExceptionList"
                  value={hideExceptionList}
                  onChange={(e) =>
                    updateFab({ hideExceptionList: e.target.value })
                  }
                />
              </SettingRow>
              <SettingRow
                title={i18n("translate_blacklist")}
                description={i18n("pattern_helper")}
                align="start"
                controlMinWidth={420}
                controlMaxWidth="100%"
              >
                <Input
                  fullWidth
                  variant="standard"
                  name="blacklist"
                  value={blacklist}
                  onChange={handleChange}
                  maxRows={10}
                  multiline
                />
              </SettingRow>
            </SettingSection>
            {isExt && (
              <>
                <SettingSection title={i18n("translation_cache", "翻译缓存")}>
                  <SettingRow title={i18n("clear_all_cache_now")}>
                    <Button variant="outlined" onClick={handleClearCache}>
                      {i18n("clear_all_cache_now")}
                    </Button>
                  </SettingRow>
                  <SettingRow title={i18n("if_clear_cache")}>
                    <Select
                      fullWidth
                      variant="standard"
                      name="clearCache"
                      value={clearCache}
                      onChange={handleChange}
                      helperText={
                        <Link component="button" onClick={handleClearCache}>
                          {i18n("clear_all_cache_now")}
                        </Link>
                      }
                    >
                      <MenuItem value={false}>
                        {i18n("clear_cache_never")}
                      </MenuItem>
                      <MenuItem value={true}>
                        {i18n("clear_cache_restart")}
                      </MenuItem>
                    </Select>
                  </SettingRow>
                </SettingSection>
                <AdvancedSettings title={i18n("advanced_settings", "高级设置")}>
                  <SettingRow
                    title={i18n("cache_max_age", "缓存有效期（秒）")}
                    description={i18n(
                      "cache_max_age_help",
                      "默认 604800 秒（7 天）；0 表示不按时间过期。缩短有效期立即生效，延长不恢复已过期缓存。"
                    )}
                  >
                    <ValidationInput
                      fullWidth
                      variant="standard"
                      type="number"
                      name="cacheMaxAge"
                      value={cacheMaxAge}
                      onChange={handleChange}
                      min={CACHE_LIMITS.cacheMaxAge.min}
                      max={CACHE_LIMITS.cacheMaxAge.max}
                    />
                  </SettingRow>
                  <SettingRow
                    title={i18n("cache_max_entries", "最大缓存条目数")}
                    description={i18n(
                      "cache_max_entries_help",
                      "默认 2000 条，超过上限时移除最早写入的缓存；永久缓存同样受此限制。"
                    )}
                  >
                    <ValidationInput
                      fullWidth
                      variant="standard"
                      type="number"
                      name="cacheMaxEntries"
                      value={cacheMaxEntries}
                      onChange={handleChange}
                      min={CACHE_LIMITS.cacheMaxEntries.min}
                      max={CACHE_LIMITS.cacheMaxEntries.max}
                    />
                  </SettingRow>
                  <SettingRow
                    title={i18n("disabled_orilist")}
                    description={i18n("pattern_helper")}
                    align="start"
                    controlMinWidth={420}
                    controlMaxWidth="100%"
                  >
                    <Input
                      fullWidth
                      variant="standard"
                      name="orilist"
                      value={orilist}
                      onChange={handleChange}
                      multiline
                    />
                  </SettingRow>
                  <SettingRow
                    title={i18n("disabled_csplist")}
                    description={
                      i18n("pattern_helper") +
                      " " +
                      i18n("disabled_csplist_helper")
                    }
                    align="start"
                    controlMinWidth={420}
                    controlMaxWidth="100%"
                  >
                    <Input
                      fullWidth
                      variant="standard"
                      name="csplist"
                      value={csplist}
                      onChange={handleChange}
                      multiline
                    />
                  </SettingRow>
                </AdvancedSettings>
              </>
            )}
          </>
        ) : section === "shortcuts" ? (
          <>
            <PageHeading
              title={i18n("shortcuts", "快捷键")}
              description={i18n(
                "shortcuts_settings_help",
                "为常用翻译操作设置快捷键。"
              )}
            />
            {isExt ? (
              <Button
                variant="outlined"
                onClick={() =>
                  browser.tabs.create({ url: "chrome://extensions/shortcuts" })
                }
              >
                {i18n("open_browser_shortcuts", "打开浏览器快捷键设置")}
              </Button>
            ) : (
              <SettingSection title={i18n("shortcuts", "快捷键")}>
                <SettingRow title={i18n("toggle_translate_shortcut")}>
                  <ShortcutItem action={OPT_SHORTCUT_TRANSLATE} />
                </SettingRow>
                <SettingRow title={i18n("toggle_transonly_shortcut")}>
                  <ShortcutItem action={OPT_SHORTCUT_TRANSONLY} />
                </SettingRow>
                <SettingRow title={i18n("toggle_style_shortcut")}>
                  <ShortcutItem action={OPT_SHORTCUT_STYLE} />
                </SettingRow>
                <SettingRow title={i18n("toggle_popup_shortcut")}>
                  <ShortcutItem action={OPT_SHORTCUT_POPUP} />
                </SettingRow>
                <SettingRow title={i18n("open_setting_shortcut")}>
                  <ShortcutItem action={OPT_SHORTCUT_SETTING} />
                </SettingRow>
              </SettingSection>
            )}
          </>
        ) : (
          <>
            <PageHeading
              title={i18n("general_settings", "常规设置")}
              description={i18n(
                "general_settings_help",
                "让翻译适合你的阅读习惯。"
              )}
            />
            <LanguageSettings />
            <SettingSection title={i18n("web_translation", "网页翻译")}>
              {defaultRule && (
                <>
                  <SettingRow title={i18n("translate_service")}>
                    <Select
                      variant="standard"
                      value={defaultRule.apiSlug}
                      onChange={(e) => put("*", { apiSlug: e.target.value })}
                    >
                      {setting.transApis
                        .filter((api) => !api.isDisabled)
                        .map((api) => (
                          <MenuItem key={api.apiSlug} value={api.apiSlug}>
                            {api.apiName}
                          </MenuItem>
                        ))}
                    </Select>
                  </SettingRow>
                  <SettingRow title={i18n("display_mode", "显示方式")}>
                    <SegmentedControl
                      label={i18n("display_mode", "显示方式")}
                      value={
                        defaultRule.transOnly === "true" ? "only" : "bilingual"
                      }
                      options={[
                        {
                          value: "bilingual",
                          label: i18n("bilingual_display", "双语对照"),
                        },
                        {
                          value: "only",
                          label: i18n("translation_only", "仅译文"),
                        },
                      ]}
                      onChange={(value) =>
                        put("*", {
                          transOnly: value === "only" ? "true" : "false",
                        })
                      }
                    />
                  </SettingRow>
                </>
              )}
              <SettingRow title={i18n("show_fab", "显示悬浮按钮")}>
                <Switch
                  checked={!isHide}
                  onChange={(e) => updateFab({ isHide: !e.target.checked })}
                  inputProps={{
                    "aria-label": i18n("show_fab", "显示悬浮按钮"),
                  }}
                />
              </SettingRow>
              <SettingRow title={i18n("fab_click_action")}>
                <Select
                  fullWidth
                  variant="standard"
                  name="fabClickAction"
                  value={fabClickAction}
                  onChange={(e) =>
                    updateFab({ fabClickAction: e.target.value })
                  }
                >
                  <MenuItem value={0}>{i18n("fab_click_menu")}</MenuItem>
                  <MenuItem value={1}>{i18n("fab_click_translate")}</MenuItem>
                </Select>
              </SettingRow>
            </SettingSection>
            <SettingSection
              title={i18n("glossary_and_scenario_title", "术语表与场景预设")}
            >
              <SettingRow
                title={i18n("scenario_preset_label", "场景 Prompt 预设")}
                description={i18n(
                  "scenario_preset_help",
                  "为 AI 翻译自动注入领域风格与专有名词保护约束；也可在网站规则中按站点单独指定。"
                )}
              >
                <Select
                  fullWidth
                  variant="standard"
                  name="activeScenarioPreset"
                  value={activeScenarioPreset}
                  onChange={handleChange}
                >
                  {SCENARIO_PRESETS.map((preset) => (
                    <MenuItem key={preset.id || "default"} value={preset.id}>
                      {i18n(preset.nameKey, preset.name)}
                    </MenuItem>
                  ))}
                </Select>
              </SettingRow>
              <SettingRow
                title={i18n("glossary_label", "专业术语表")}
                description={i18n(
                  "glossary_help",
                  "AI 翻译时自动注入术语对照，避免专有名词误译；可在网站规则中按站点绑定不同术语表。"
                )}
              >
                <Select
                  fullWidth
                  variant="standard"
                  name="activeGlossaryId"
                  value={activeGlossaryId}
                  onChange={handleChange}
                >
                  <MenuItem value="">
                    {i18n("glossary_none", "不启用")}
                  </MenuItem>
                  {allGlossaries.map((item) => (
                    <MenuItem key={item.id} value={item.id}>
                      {item.builtin
                        ? i18n(item.nameKey, item.name)
                        : `${item.name} (${item.terms?.length || 0})`}
                    </MenuItem>
                  ))}
                </Select>
              </SettingRow>
              <SettingRow
                title={i18n("glossary_custom_add", "新增自定义术语表")}
                description={i18n(
                  "glossary_custom_help",
                  "每行一条，格式：原文 => 译文（例如：Attention => 注意力机制）。"
                )}
                align="start"
                controlMinWidth={360}
                controlMaxWidth="100%"
              >
                <Stack spacing={1.5} sx={{ width: "100%" }}>
                  <Input
                    fullWidth
                    variant="standard"
                    placeholder={i18n(
                      "glossary_name_placeholder",
                      "术语表名称（如：Rust 文档）"
                    )}
                    value={newGlossaryName}
                    onChange={(e) => setNewGlossaryName(e.target.value)}
                  />
                  <Input
                    fullWidth
                    variant="standard"
                    multiline
                    minRows={3}
                    maxRows={6}
                    placeholder={"Zero-shot => 零样本\nHydration => 水合"}
                    value={newGlossaryText}
                    onChange={(e) => setNewGlossaryText(e.target.value)}
                  />
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={handleSaveCustomGlossary}
                    >
                      {i18n("glossary_save_btn", "保存并启用")}
                    </Button>
                    {activeGlossaryId &&
                      (Array.isArray(glossaries) ? glossaries : []).some(
                        (item) => item.id === activeGlossaryId
                      ) && (
                        <Button
                          size="small"
                          color="error"
                          variant="text"
                          onClick={() =>
                            handleDeleteCustomGlossary(activeGlossaryId)
                          }
                        >
                          {i18n("glossary_delete_active", "删除当前自定义术语表")}
                        </Button>
                      )}
                  </Stack>
                </Stack>
              </SettingRow>
            </SettingSection>
            <AdvancedSettings title={i18n("advanced_settings", "高级设置")}>
              <SettingRow title={i18n("if_pre_init")}>
                <Select
                  fullWidth
                  variant="standard"
                  name="preInit"
                  value={preInit}
                  onChange={handleChange}
                >
                  <MenuItem value={true}>{i18n("enable")}</MenuItem>
                  <MenuItem value={false}>{i18n("disable")}</MenuItem>
                </Select>
              </SettingRow>
              <SettingRow title={i18n("min_translate_length")}>
                <ValidationInput
                  fullWidth
                  variant="standard"
                  label={i18n("min_translate_length")}
                  type="number"
                  name="minLength"
                  value={minLength}
                  onChange={handleChange}
                  min={1}
                  max={100}
                />
              </SettingRow>
              <SettingRow title={i18n("max_translate_length")}>
                <ValidationInput
                  fullWidth
                  variant="standard"
                  label={i18n("max_translate_length")}
                  type="number"
                  name="maxLength"
                  value={maxLength}
                  onChange={handleChange}
                  min={100}
                  max={100000}
                />
              </SettingRow>
              <SettingRow title={i18n("num_of_newline_characters")}>
                <ValidationInput
                  fullWidth
                  variant="standard"
                  label={i18n("num_of_newline_characters")}
                  type="number"
                  name="newlineLength"
                  value={newlineLength}
                  onChange={handleChange}
                  min={1}
                  max={1000}
                />
              </SettingRow>
              <SettingRow title={i18n("translate_interval")}>
                <ValidationInput
                  fullWidth
                  variant="standard"
                  label={i18n("translate_interval")}
                  type="number"
                  name="transInterval"
                  value={transInterval}
                  onChange={handleChange}
                  min={1}
                  max={2000}
                />
              </SettingRow>
              <SettingRow title={i18n("http_timeout")}>
                <ValidationInput
                  fullWidth
                  variant="standard"
                  label={i18n("http_timeout")}
                  type="number"
                  name="httpTimeout"
                  value={httpTimeout}
                  onChange={handleChange}
                  min={1}
                  max={600}
                />
              </SettingRow>
              <SettingRow title={i18n("touch_translate_shortcut")}>
                <Select
                  fullWidth
                  variant="standard"
                  name="touchModes"
                  value={touchModes}
                  onChange={handleChange}
                  multiple
                >
                  {[0, 2, 3, 4, 5, 6, 7].map((item) => (
                    <MenuItem key={item} value={item}>
                      {i18n(`touch_tap_${item}`)}
                    </MenuItem>
                  ))}
                </Select>
              </SettingRow>
              <SettingRow title={i18n("context_menus")}>
                <Select
                  fullWidth
                  variant="standard"
                  name="contextMenuType"
                  value={contextMenuType}
                  onChange={handleChange}
                >
                  <MenuItem value={0}>{i18n("hide_context_menus")}</MenuItem>
                  <MenuItem value={1}>{i18n("simple_context_menus")}</MenuItem>
                  <MenuItem value={2}>
                    {i18n("secondary_context_menus")}
                  </MenuItem>
                </Select>
              </SettingRow>
              <SettingRow title={i18n("detected_lang")}>
                <Select
                  fullWidth
                  variant="standard"
                  name="langDetector"
                  value={langDetector}
                  onChange={handleChange}
                >
                  <MenuItem value={"-"}>{i18n("disable")}</MenuItem>
                  {OPT_LANGDETECTOR_ALL.map((item) => (
                    <MenuItem value={item} key={item}>
                      {item}
                    </MenuItem>
                  ))}
                </Select>
              </SettingRow>
              <SettingRow title={i18n("log_level")}>
                <Select
                  fullWidth
                  variant="standard"
                  name="logLevel"
                  value={logLevel}
                  onChange={handleChange}
                >
                  {Object.values(LogLevel).map(({ value, name }) => (
                    <MenuItem value={value} key={value}>
                      {name}
                    </MenuItem>
                  ))}
                </Select>
              </SettingRow>
            </AdvancedSettings>
          </>
        )}
      </Stack>
    </Box>
  );
}
