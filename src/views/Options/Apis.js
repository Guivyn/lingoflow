import { API_LIMITS } from "../../core/storage/constraints";
import {
  useState,
  useEffect,
  useMemo,
  useCallback,
  useLayoutEffect,
  useRef,
} from "react";
import { useI18n } from "../../hooks/I18n";
import { useSetting } from "../../hooks/Setting";
import { useAlert } from "../../hooks/Alert";
import { useApiList, useApiItem } from "../../hooks/Api";
import { useConfirm } from "../../hooks/Confirm";
import { resolveApiPromptSettings } from "../../config/prompt";
import { apiTranslate } from "../../services";
import { fetchModelList } from "../../libs/modelList";
import {
  AddIcon,
  AdvancedSettings,
  PageHeading,
  tokens,
  ApiIcon,
  BlockIcon,
  Box,
  Button,
  CheckCircleOutlineIcon,
  Checkbox,
  CodeField,
  DeleteIcon,
  DragIndicatorIcon,
  FormControlLabel,
  Grid,
  Input,
  KeyboardArrowDownIcon,
  List,
  ListItem,
  ListItemButton,
  LoadingButton,
  Menu,
  MenuItem,
  PushPinIcon,
  ReusableAutocomplete,
  Select,
  ShowMoreButton,
  Stack,
  StarIcon,
  SwapVertIcon,
  Switch,
  Tooltip,
  Typography,
  ValidationInput,
} from "../../ui";
import {
  OPT_TRANS_DEEPLX,
  OPT_TRANS_CUSTOMIZE,
  OPT_TRANS_GOOGLE,
  OPT_TRANS_MICROSOFT,
  OPT_TRANS_DEEPSEEK,
  OPT_TRANS_DEEPL,
  OPT_TRANS_OPENAI,
  DEFAULT_FETCH_LIMIT,
  DEFAULT_FETCH_INTERVAL,
  DEFAULT_HTTP_TIMEOUT,
  DEFAULT_BATCH_INTERVAL,
  DEFAULT_BATCH_SIZE,
  DEFAULT_BATCH_LENGTH,
  DEFAULT_BATCH_CONCURRENCY,
  DEFAULT_CONTEXT_SIZE,
  OPT_ALL_TRANS_TYPES,
  OPT_LANGS_LIST,
  API_SPE_TYPES,
  BUILTIN_STONES,
  BUILTIN_PLACEHOLDERS,
  BUILTIN_PLACETAGS,
  THINKING_PARAM_MAP,
  DEFAULT_NOBATCH_PROMPT_SLUG,
  DEFAULT_BATCH_PROMPT_SLUG,
  DEFAULT_SUBTITLE_PROMPT_SLUG,
  DEFAULT_DICTIONARY_PROMPT_SLUG,
  getBatchPromptOptions,
  getDictionaryPromptOptions,
  getNobatchPromptOptions,
  getPromptDisplayName,
  getSubtitlePromptOptions,
} from "../../config";
import { usePromptList } from "../../hooks/Prompt";

const API_ICON_SIZE = 22;
const API_LIST_CONTROL_SIZE = 24;
const API_LIST_CONTROL_GAP = 0.5;
const API_DRAFT_STORAGE_PREFIX = "lingoflow_api_draft:";
const API_SELECTION_STORAGE_KEY = "lingoflow_api_selection";

function getApiDraft(apiSlug) {
  if (typeof window === "undefined" || !apiSlug) return null;
  try {
    const raw = window.sessionStorage.getItem(
      `${API_DRAFT_STORAGE_PREFIX}${apiSlug}`
    );
    return raw ? JSON.parse(raw) : null;
  } catch (err) {
    return null;
  }
}

function setApiDraft(apiSlug, value) {
  if (typeof window === "undefined" || !apiSlug) return;
  try {
    window.sessionStorage.setItem(
      `${API_DRAFT_STORAGE_PREFIX}${apiSlug}`,
      JSON.stringify(value)
    );
  } catch (err) {
    // sessionStorage 受限时仍保留正常的显式保存流程。
  }
}

function clearApiDraft(apiSlug) {
  if (typeof window === "undefined" || !apiSlug) return;
  try {
    window.sessionStorage.removeItem(`${API_DRAFT_STORAGE_PREFIX}${apiSlug}`);
  } catch (err) {
    // 忽略受限存储环境。
  }
}

const apiListControlSx = {
  width: API_LIST_CONTROL_SIZE,
  height: API_LIST_CONTROL_SIZE,
  flex: `0 0 ${API_LIST_CONTROL_SIZE}px`,
};

// Keep icon paths tied to apiType because apiName is user editable.
const API_ICON_FILES = {
  [OPT_TRANS_GOOGLE]: "Google.svg",
  [OPT_TRANS_MICROSOFT]: "Microsoft.svg",
  [OPT_TRANS_DEEPSEEK]: "DeepSeek.svg",
  [OPT_TRANS_DEEPL]: "DeepL.svg",
  [OPT_TRANS_DEEPLX]: "DeepL.svg",
  [OPT_TRANS_OPENAI]: "OpenAI.svg",
};

function getApiIconSrc(apiType) {
  const iconFile = API_ICON_FILES[apiType];

  if (!iconFile) {
    return "";
  }

  return `${process.env.PUBLIC_URL || "."}/api/${iconFile}`;
}

function ApiProviderIcon({ apiType, disabled = false, sx = {} }) {
  const iconSrc = getApiIconSrc(apiType);

  return (
    <Box
      sx={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: API_ICON_SIZE,
        height: API_ICON_SIZE,
        flex: "0 0 auto",
        opacity: disabled ? 0.5 : 1,
        ...sx,
      }}
    >
      {iconSrc ? (
        <Box
          component="img"
          src={iconSrc}
          alt=""
          aria-hidden="true"
          sx={(theme) => ({
            width: API_ICON_SIZE,
            height: API_ICON_SIZE,
            objectFit: "contain",
            display: "block",
            filter:
              theme.palette.mode === "dark" &&
              API_SPE_TYPES.darkIcon.has(apiType)
                ? "invert(100%)"
                : "none",
          })}
        />
      ) : (
        <ApiIcon fontSize="small" color="action" />
      )}
    </Box>
  );
}

function TestButton({ api }) {
  const i18n = useI18n();
  const alert = useAlert();
  const { setting: { prompts, subtitleSetting, uiLang } = {} } = useSetting();
  const [loading, setLoading] = useState(false);
  const handleApiTest = async () => {
    try {
      setLoading(true);
      const text = "The quick brown fox jumps over the lazy dog.";

      const apiSetting = resolveApiPromptSettings(
        { ...api },
        prompts,
        subtitleSetting
      );

      // 测试译文目标语言跟随界面语言；界面语言为英文（与原文相同）时回退到简体中文
      const fromLang = "en";
      const UI_LANG_TO_TRANS = { zh: "zh-CN", zh_TW: "zh-TW" };
      let toLang = UI_LANG_TO_TRANS[uiLang] || uiLang;
      if (!OPT_LANGS_LIST.includes(toLang) || toLang === fromLang) {
        toLang = "zh-CN";
      }

      const { trText } = await apiTranslate({
        text,
        fromLang,
        toLang,
        apiSetting,
        useCache: false,
        usePool: false,
      });
      if (!trText) {
        throw new Error("empty result");
      }
      alert.success(
        <>
          <div>{i18n("test_success")}</div>
          <div>{text}</div>
          <div>{trText}</div>
        </>
      );
    } catch (err) {
      // alert.error(`${i18n("test_failed")}: ${err.message}`);
      let msg = err.message;
      try {
        msg = JSON.stringify(JSON.parse(err.message), null, 2);
      } catch (err) {
        // skip
      }
      alert.error(
        <>
          <div>{i18n("test_failed")}</div>
          {msg === err.message ? <div>{msg}</div> : <pre>{msg}</pre>}
        </>
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <LoadingButton
      size="small"
      variant="outlined"
      onClick={handleApiTest}
      loading={loading}
    >
      {i18n("click_test")}
    </LoadingButton>
  );
}

/**
 * 敏感文本输入框。
 * 失焦时仅展示圆点，避免 API 密钥在配置页面长期明文暴露；
 * 聚焦编辑时恢复真实值，确保保存、测试和多行密钥逻辑仍使用原始字段值。
 */
function SensitiveTextField({ value = "", onChange, inputProps, ...props }) {
  const [editing, setEditing] = useState(false);
  const displayValue = editing
    ? value
    : String(value)
        .split("\n")
        .map((line) => (line ? "•".repeat(Math.min(line.length, 24)) : ""))
        .join("\n");

  return (
    <Input
      variant="standard"
      {...props}
      value={displayValue}
      onFocus={() => setEditing(true)}
      onBlur={() => setEditing(false)}
      onChange={editing ? onChange : undefined}
      inputProps={{
        ...inputProps,
        readOnly: !editing,
      }}
    />
  );
}

function ApiFields({ apiSlug, deleteApi, copyApi, onCollapse }) {
  const { api, update, reset } = useApiItem(apiSlug);
  const { prompts } = usePromptList();
  const i18n = useI18n();
  const [formData, setFormData] = useState(
    () => getApiDraft(apiSlug) || api || {}
  );
  const [showMore, setShowMore] = useState(false);
  const [modelOptions, setModelOptions] = useState([]);
  const [modelListStatus, setModelListStatus] = useState("idle");
  const [modelListError, setModelListError] = useState("");
  const requestedModelListKeyRef = useRef("");
  const confirm = useConfirm();

  useLayoutEffect(() => {
    setFormData(getApiDraft(apiSlug) || api || {});
  }, [api, apiSlug]);

  useLayoutEffect(() => {
    setShowMore(false);
    setModelOptions([]);
    setModelListStatus("idle");
    setModelListError("");
    requestedModelListKeyRef.current = "";
  }, [apiSlug]);

  const activeFormData = useMemo(
    () => (formData?.apiSlug === apiSlug ? formData : api || {}),
    [api, apiSlug, formData]
  );

  const isModified = useMemo(() => {
    if (!api || activeFormData?.apiSlug !== apiSlug) {
      return false;
    }

    return JSON.stringify(api) !== JSON.stringify(activeFormData);
  }, [api, apiSlug, activeFormData]);

  // 所有编辑入口统一写入会话草稿，避免提示词、置顶等特殊控件绕过草稿逻辑。
  useEffect(() => {
    if (isModified) {
      setApiDraft(apiSlug, activeFormData);
    }
  }, [activeFormData, apiSlug, isModified]);

  const handleChange = (e) => {
    e?.preventDefault();
    let { name, value, type, checked } = e.target;

    if (type === "checkbox" || type === "switch") {
      value = checked;
    }

    setFormData((prevData) => {
      const baseData = prevData?.apiSlug === apiSlug ? prevData : api || {};
      const newData = {
        ...baseData,
        [name]: value,
      };

      if (name === "useStream" && value === false) {
        newData.streamRenderMode = "disabled";
      }

      if (name === "isDisabled") {
        newData.sortOrder = value ? 999 : 0;
      }

      return newData;
    });
  };

  const handlePromptChange = (e) => {
    e?.preventDefault();
    const { name, value } = e.target;
    const prompt = prompts.find((item) => item.slug === value);

    setFormData((prevData) => {
      const baseData = prevData?.apiSlug === apiSlug ? prevData : api || {};
      const newData = {
        ...baseData,
        [name]: value,
      };

      if (name === "batchPromptSlug" && prompt) {
        newData.systemPrompt = prompt.systemPrompt;
      }

      if (name === "nobatchPromptSlug" && prompt) {
        newData.nobatchPrompt = prompt.systemPrompt;
        newData.nobatchUserPrompt = prompt.userPrompt;
      }

      if (name === "subtitlePromptSlug" && prompt) {
        newData.subtitlePrompt = prompt.systemPrompt;
      }

      if (name === "dictPromptSlug" && prompt) {
        newData.dictPrompt = prompt.systemPrompt;
        newData.dictUserPrompt = prompt.userPrompt;
      }

      return newData;
    });
  };

  const handleSave = async () => {
    const savedSetting = await update(activeFormData);
    if (!savedSetting) return;
    clearApiDraft(apiSlug);
    if (activeFormData.isDisabled || activeFormData.sortOrder === -1) {
      onCollapse?.();
    }
  };

  const handleReset = async () => {
    const savedSetting = await reset();
    if (savedSetting) {
      clearApiDraft(apiSlug);
    }
  };

  const handleCopy = () => {
    copyApi(activeFormData);
  };

  const handleDelete = async () => {
    const isConfirmed = await confirm({
      confirmText: i18n("delete"),
      cancelText: i18n("cancel"),
    });

    if (isConfirmed) {
      clearApiDraft(apiSlug);
      deleteApi(apiSlug);
    }
  };

  const {
    url = "",
    key = "",
    model = "",
    modelListUrl = "",
    apiType,
    // userPrompt = "",
    customHeader = "",
    customBody = "",
    fetchLimit = DEFAULT_FETCH_LIMIT,
    fetchInterval = DEFAULT_FETCH_INTERVAL,
    httpTimeout = DEFAULT_HTTP_TIMEOUT,
    reqHook = "",
    resHook = "",
    temperature = 0,
    maxTokens = 20480,
    apiName = "",
    isDisabled = false,
    useBatchFetch = false,
    useStream = false,
    streamRenderMode = "disabled",
    transAllnow = false,
    rootMargin = 500,
    batchInterval = DEFAULT_BATCH_INTERVAL,
    batchSize = DEFAULT_BATCH_SIZE,
    batchLength = DEFAULT_BATCH_LENGTH,
    batchConcurrency = DEFAULT_BATCH_CONCURRENCY,
    useContext = false,
    contextSize = DEFAULT_CONTEXT_SIZE,
    tone = "neutral",
    placeholder = BUILTIN_PLACEHOLDERS[0],
    placetag = BUILTIN_PLACETAGS[0],
    placetagFormat = "compact",
    sortOrder = 0,
    thinkingMode = "auto",
    thinkingEffort = "_default",
    batchPromptSlug = "",
    nobatchPromptSlug = "",
    subtitlePromptSlug = "",
    dictPromptSlug = "",
  } = activeFormData;
  const contextForcesSerialBatch =
    useContext && API_SPE_TYPES.context.has(apiType);

  useEffect(() => {
    setModelListStatus("idle");
    setModelListError("");
    requestedModelListKeyRef.current = "";
  }, [modelListUrl, key]);

  const thinkingParam = THINKING_PARAM_MAP[apiType];
  const selectedBatchPromptSlug = Object.prototype.hasOwnProperty.call(
    activeFormData,
    "batchPromptSlug"
  )
    ? batchPromptSlug
    : DEFAULT_BATCH_PROMPT_SLUG;
  const selectedNobatchPromptSlug = Object.prototype.hasOwnProperty.call(
    activeFormData,
    "nobatchPromptSlug"
  )
    ? nobatchPromptSlug
    : DEFAULT_NOBATCH_PROMPT_SLUG;
  const selectedSubtitlePromptSlug = Object.prototype.hasOwnProperty.call(
    activeFormData,
    "subtitlePromptSlug"
  )
    ? subtitlePromptSlug
    : DEFAULT_SUBTITLE_PROMPT_SLUG;
  const selectedDictPromptSlug = Object.prototype.hasOwnProperty.call(
    activeFormData,
    "dictPromptSlug"
  )
    ? dictPromptSlug
    : DEFAULT_DICTIONARY_PROMPT_SLUG;
  const nobatchPromptOptions = useMemo(
    () => getNobatchPromptOptions(prompts),
    [prompts]
  );
  const batchPromptOptions = useMemo(
    () => getBatchPromptOptions(prompts),
    [prompts]
  );
  const subtitlePromptOptions = useMemo(
    () => getSubtitlePromptOptions(prompts),
    [prompts]
  );
  const dictionaryPromptOptions = useMemo(
    () => getDictionaryPromptOptions(prompts),
    [prompts]
  );

  const keyHelper = useMemo(
    () => (API_SPE_TYPES.mulkeys.has(apiType) ? i18n("mulkeys_help") : ""),
    [apiType, i18n]
  );

  const allModelOptions = useMemo(() => {
    return Array.from(new Set(modelOptions));
  }, [modelOptions]);

  const modelListHelperText = useMemo(() => {
    if (modelListStatus === "loading") {
      return i18n("model_list_loading");
    }

    if (modelListStatus === "empty") {
      return i18n("model_list_empty");
    }

    if (modelListStatus === "error") {
      return `${i18n("model_list_fetch_failed")}: ${modelListError}`;
    }

    return "";
  }, [i18n, modelListError, modelListStatus]);

  const handleLoadModelList = useCallback(async () => {
    const requestKey = `${apiSlug}|${modelListUrl}|${key}`;
    if (
      !modelListUrl?.trim() ||
      !key?.trim() ||
      requestedModelListKeyRef.current === requestKey ||
      modelListStatus === "loading"
    ) {
      return;
    }

    requestedModelListKeyRef.current = requestKey;
    setModelListStatus("loading");
    setModelListError("");

    try {
      const nextModelOptions = await fetchModelList({
        apiType,
        modelListUrl,
        key,
        httpTimeout,
      });
      setModelOptions(nextModelOptions);
      setModelListStatus(nextModelOptions.length > 0 ? "success" : "empty");
    } catch (err) {
      setModelListStatus("error");
      setModelListError(err?.message || String(err));
    }
  }, [apiSlug, apiType, httpTimeout, key, modelListStatus, modelListUrl]);

  return (
    <Stack
      className="lf-api-fields"
      spacing={2.5}
      sx={{ "& > .MuiFormControl-root": { width: "100%" } }}
    >
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Typography
          component="h2"
          sx={{ fontFamily: tokens.font.display, fontSize: 22 }}
        >
          {apiName || apiType}
        </Typography>
        <Switch
          checked={!isDisabled}
          inputProps={{ "aria-label": i18n("enable") }}
          onChange={(e) =>
            handleChange({
              target: { name: "isDisabled", value: !e.target.checked },
            })
          }
        />
      </Stack>
      <Box>
        <Input
          variant="standard"
          size="small"
          fullWidth
          label={i18n("api_name")}
          name="apiName"
          value={apiName}
          onChange={handleChange}
        />
      </Box>
      {!API_SPE_TYPES.machine.has(apiType) && (
        <>
          <Input
            variant="standard"
            size="small"
            label={i18n("service_url", "服务地址")}
            name="url"
            value={url}
            onChange={handleChange}
            multiline={apiType === OPT_TRANS_DEEPLX}
            maxRows={10}
            helperText={
              apiType === OPT_TRANS_DEEPLX ? i18n("mulkeys_help") : ""
            }
          />
          <SensitiveTextField
            variant="standard"
            size="small"
            label="API Key"
            name="key"
            value={key}
            onChange={handleChange}
            multiline={API_SPE_TYPES.mulkeys.has(apiType)}
            maxRows={10}
            helperText={keyHelper}
          />
        </>
      )}
      {API_SPE_TYPES.ai.has(apiType) && (
        <ReusableAutocomplete
          freeSolo
          size="small"
          fullWidth
          options={allModelOptions}
          name="model"
          label={i18n("model_name", "模型")}
          value={model}
          onChange={handleChange}
          onFocus={handleLoadModelList}
          loading={modelListStatus === "loading"}
          loadingText={i18n("model_list_loading")}
          noOptionsText={i18n("model_list_empty")}
          textFieldProps={{
            helperText: modelListHelperText,
            error: modelListStatus === "error",
          }}
        />
      )}
      <Stack
        direction="row"
        spacing={1.5}
        alignItems="center"
        flexWrap="wrap"
        useFlexGap
      >
        <Button
          size="small"
          variant="contained"
          onClick={handleSave}
          disabled={!isModified}
        >
          {i18n("save")}
        </Button>
        <TestButton api={activeFormData} />
        <Typography
          sx={{ fontSize: tokens.font.sizeCaption, color: "text.secondary" }}
        >
          {isModified
            ? i18n("api_unsaved_changes", "有未保存的修改")
            : i18n("api_saved_settings", "当前配置已保存")}
        </Typography>
      </Stack>
      <AdvancedSettings title={i18n("advanced_settings", "高级设置")}>
        <Stack
          spacing={2.5}
          sx={(theme) => ({
            mt: 1,
            p: { xs: 1.5, md: 2.5 },
            borderRadius: "10px",
            border: `1px solid ${theme.palette.divider}`,
            bgcolor:
              theme.palette.mode === "dark"
                ? "rgba(255, 255, 255, 0.02)"
                : "rgba(0, 0, 0, 0.015)",
            "& .MuiGrid-item": {
              flexBasis: { xs: "100%", lg: "50%" },
              maxWidth: { xs: "100%", lg: "50%" },
            },
            "& .MuiInputBase-root": {
              borderRadius: "6px",
              bgcolor:
                theme.palette.mode === "dark"
                  ? "rgba(255, 255, 255, 0.04)"
                  : "#ffffff",
            },
            "& .MuiFilledInput-root": {
              borderRadius: "6px",
              border: `1px solid ${theme.palette.divider}`,
              bgcolor:
                theme.palette.mode === "dark"
                  ? "rgba(255, 255, 255, 0.04)"
                  : "#ffffff",
              "&:before, &:after": {
                display: "none",
              },
            },
            "& input[type='number']": {
              textAlign: "left",
            },
          })}
        >
          <Grid container spacing={2}>
            <Grid item xs={12} sm={12} md={6} lg={3}>
              <Select
                fullWidth
                size="small"
                name="transAllnow"
                value={transAllnow}
                label={i18n("trigger_mode")}
                onChange={handleChange}
              >
                <MenuItem value={false}>{i18n("mk_pagescroll")}</MenuItem>
                <MenuItem value={true}>{i18n("mk_pageopen")}</MenuItem>
              </Select>
            </Grid>
            <Grid item xs={12} sm={12} md={6} lg={3}>
              <ValidationInput
                fullWidth
                size="small"
                label={i18n("pagescroll_root_margin")}
                type="number"
                name="rootMargin"
                value={rootMargin}
                onChange={handleChange}
                min={0}
                max={10000}
              />
            </Grid>
          </Grid>
          {API_SPE_TYPES.ai.has(apiType) && (
            <>
              <Input
                size="small"
                fullWidth
                label={i18n("model_list_url")}
                name="modelListUrl"
                value={modelListUrl}
                onChange={handleChange}
              />
              <Box>
                <Grid container spacing={2} columns={12}>
                  <Grid item xs={12} sm={12} md={6} lg={3}>
                    <ReusableAutocomplete
                      freeSolo
                      size="small"
                      fullWidth
                      options={BUILTIN_STONES}
                      name="tone"
                      label={i18n("translation_style")}
                      value={tone}
                      onChange={handleChange}
                    />
                  </Grid>
                  <Grid item xs={12} sm={12} md={6} lg={3}>
                    <ValidationInput
                      size="small"
                      fullWidth
                      label={i18n("temperature_label", "生成随机性（0–2）")}
                      type="number"
                      name="temperature"
                      value={temperature}
                      onChange={handleChange}
                      min={API_LIMITS.temperature.min}
                      max={API_LIMITS.temperature.max}
                      isFloat={true}
                      inputProps={{
                        step: 0.1,
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={12} md={6} lg={3}>
                    <ValidationInput
                      size="small"
                      fullWidth
                      label={i18n("max_tokens_label", "最大输出长度（Token）")}
                      type="number"
                      name="maxTokens"
                      value={maxTokens}
                      onChange={handleChange}
                      min={API_LIMITS.maxTokens.min}
                      max={API_LIMITS.maxTokens.max}
                    />
                  </Grid>
                </Grid>
              </Box>
            </>
          )}
          {apiType === OPT_TRANS_CUSTOMIZE && (
            <>
              <CodeField
                size="small"
                label={"Request Hook"}
                name="reqHook"
                value={reqHook}
                onChange={handleChange}
                maxRows={10}
                FormHelperTextProps={{
                  component: "div",
                }}
                helperText={
                  <Box component="pre" sx={{ overflowX: "auto" }}>
                    {i18n("request_hook_helper")}
                  </Box>
                }
              />
              <CodeField
                size="small"
                label={"Response Hook"}
                name="resHook"
                value={resHook}
                onChange={handleChange}
                maxRows={10}
                FormHelperTextProps={{
                  component: "div",
                }}
                helperText={
                  <Box component="pre" sx={{ overflowX: "auto" }}>
                    {i18n("response_hook_helper")}
                  </Box>
                }
              />
            </>
          )}
          {API_SPE_TYPES.batch.has(apiType) && (
            <Box>
              <Grid container spacing={2} columns={12}>
                <Grid item xs={12} sm={12} md={6} lg={3}>
                  <Select
                    fullWidth
                    size="small"
                    name="useBatchFetch"
                    value={useBatchFetch}
                    label={i18n("use_batch_fetch")}
                    onChange={handleChange}
                  >
                    <MenuItem value={false}>{i18n("disable")}</MenuItem>
                    <MenuItem value={true}>{i18n("enable")}</MenuItem>
                  </Select>
                </Grid>
                <Grid item xs={12} sm={12} md={6} lg={3}>
                  <ValidationInput
                    size="small"
                    fullWidth
                    label={i18n("batch_interval")}
                    type="number"
                    name="batchInterval"
                    value={batchInterval}
                    onChange={handleChange}
                    min={API_LIMITS.batchInterval.min}
                    max={API_LIMITS.batchInterval.max}
                  />
                </Grid>
                <Grid item xs={12} sm={12} md={6} lg={3}>
                  <ValidationInput
                    size="small"
                    fullWidth
                    label={i18n("batch_size")}
                    type="number"
                    name="batchSize"
                    value={batchSize}
                    onChange={handleChange}
                    min={API_LIMITS.batchSize.min}
                    max={API_LIMITS.batchSize.max}
                  />
                </Grid>
                <Grid item xs={12} sm={12} md={6} lg={3}>
                  <ValidationInput
                    size="small"
                    fullWidth
                    label={i18n("batch_length")}
                    type="number"
                    name="batchLength"
                    value={batchLength}
                    onChange={handleChange}
                    min={API_LIMITS.batchLength.min}
                    max={API_LIMITS.batchLength.max}
                  />
                </Grid>
                <Grid item xs={12} sm={12} md={6} lg={3}>
                  <ValidationInput
                    size="small"
                    fullWidth
                    label={i18n("batch_concurrency")}
                    type="number"
                    name="batchConcurrency"
                    value={contextForcesSerialBatch ? 1 : batchConcurrency}
                    onChange={handleChange}
                    min={API_LIMITS.batchConcurrency.min}
                    max={API_LIMITS.batchConcurrency.max}
                    disabled={contextForcesSerialBatch}
                    helperText={
                      contextForcesSerialBatch
                        ? i18n("batch_concurrency_context_hint")
                        : ""
                    }
                  />
                </Grid>
              </Grid>
            </Box>
          )}
          <Box>
            <Grid container spacing={2} columns={12}>
              {API_SPE_TYPES.stream.has(apiType) && (
                <Grid item xs={12} sm={12} md={6} lg={3}>
                  <Select
                    fullWidth
                    size="small"
                    name="useStream"
                    value={useStream}
                    label={i18n("use_stream")}
                    onChange={handleChange}
                  >
                    <MenuItem value={false}>{i18n("disable")}</MenuItem>
                    <MenuItem value={true}>{i18n("enable")}</MenuItem>
                  </Select>
                </Grid>
              )}

              {API_SPE_TYPES.stream.has(apiType) && useStream && (
                <Grid item xs={12} sm={12} md={6} lg={3}>
                  <Select
                    fullWidth
                    size="small"
                    name="streamRenderMode"
                    value={streamRenderMode}
                    label={i18n("stream_render_mode")}
                    onChange={handleChange}
                  >
                    <MenuItem value="disabled">{i18n("disable")}</MenuItem>
                    <MenuItem value="realtime">
                      {i18n("stream_render_realtime")}
                    </MenuItem>
                    <MenuItem value="segment">
                      {i18n("stream_render_segment")}
                    </MenuItem>
                  </Select>
                </Grid>
              )}

              {API_SPE_TYPES.context.has(apiType) && (
                <>
                  <Grid item xs={12} sm={12} md={6} lg={3}>
                    {" "}
                    <Select
                      size="small"
                      fullWidth
                      name="useContext"
                      value={useContext}
                      label={i18n("use_context")}
                      onChange={handleChange}
                    >
                      <MenuItem value={false}>{i18n("disable")}</MenuItem>
                      <MenuItem value={true}>{i18n("enable")}</MenuItem>
                    </Select>
                  </Grid>
                  <Grid item xs={12} sm={12} md={6} lg={3}>
                    {" "}
                    <Input
                      size="small"
                      fullWidth
                      label={i18n("context_size")}
                      type="number"
                      name="contextSize"
                      value={contextSize}
                      onChange={handleChange}
                      min={API_LIMITS.contextSize.min}
                      max={API_LIMITS.contextSize.max}
                    />
                  </Grid>
                </>
              )}
            </Grid>
          </Box>
          <Box>
            <Grid container spacing={2} columns={12}>
              <Grid item xs={12} sm={12} md={6} lg={3}>
                <ValidationInput
                  size="small"
                  fullWidth
                  label={i18n("fetch_limit")}
                  type="number"
                  name="fetchLimit"
                  value={fetchLimit}
                  onChange={handleChange}
                  min={API_LIMITS.fetchLimit.min}
                  max={API_LIMITS.fetchLimit.max}
                />
              </Grid>
              <Grid item xs={12} sm={12} md={6} lg={3}>
                <ValidationInput
                  size="small"
                  fullWidth
                  label={i18n("fetch_interval")}
                  type="number"
                  name="fetchInterval"
                  value={fetchInterval}
                  onChange={handleChange}
                  min={API_LIMITS.fetchInterval.min}
                  max={API_LIMITS.fetchInterval.max}
                />
              </Grid>
              <Grid item xs={12} sm={12} md={6} lg={3}>
                <ValidationInput
                  size="small"
                  fullWidth
                  label={i18n("http_timeout")}
                  type="number"
                  name="httpTimeout"
                  value={httpTimeout}
                  onChange={handleChange}
                  min={API_LIMITS.httpTimeout.min}
                  max={API_LIMITS.httpTimeout.max}
                />
              </Grid>
              <Grid item xs={12} sm={12} md={6} lg={3}></Grid>
            </Grid>
          </Box>
          {API_SPE_TYPES.ai.has(apiType) && (
            <Box>
              <Grid container spacing={2} columns={12}>
                <Grid item xs={12} sm={12} md={6} lg={3}>
                  <Select
                    fullWidth
                    size="small"
                    name="nobatchPromptSlug"
                    value={selectedNobatchPromptSlug}
                    label={i18n("nobatch_prompt", "非聚合翻译提示词")}
                    onChange={handlePromptChange}
                  >
                    {nobatchPromptOptions.map((prompt) => (
                      <MenuItem key={prompt.slug} value={prompt.slug}>
                        {getPromptDisplayName(prompt, i18n)}
                      </MenuItem>
                    ))}
                  </Select>
                </Grid>
                <Grid item xs={12} sm={12} md={6} lg={3}>
                  {/* AI 词典使用独立提示词，避免复用普通翻译提示词时输出格式不可控。 */}
                  <Select
                    fullWidth
                    size="small"
                    name="batchPromptSlug"
                    value={selectedBatchPromptSlug}
                    label={i18n("batch_prompt", "聚合翻译提示词")}
                    onChange={handlePromptChange}
                  >
                    {batchPromptOptions.map((prompt) => (
                      <MenuItem key={prompt.slug} value={prompt.slug}>
                        {getPromptDisplayName(prompt, i18n)}
                      </MenuItem>
                    ))}
                  </Select>
                </Grid>
                <Grid item xs={12} sm={12} md={6} lg={3}>
                  <Select
                    fullWidth
                    size="small"
                    name="subtitlePromptSlug"
                    value={selectedSubtitlePromptSlug}
                    label={i18n("subtitle_prompt", "AI断句提示词")}
                    onChange={handlePromptChange}
                  >
                    {subtitlePromptOptions.map((prompt) => (
                      <MenuItem key={prompt.slug} value={prompt.slug}>
                        {getPromptDisplayName(prompt, i18n)}
                      </MenuItem>
                    ))}
                  </Select>
                </Grid>
                <Grid item xs={12} sm={12} md={6} lg={3}>
                  <Select
                    fullWidth
                    size="small"
                    name="dictPromptSlug"
                    value={selectedDictPromptSlug}
                    label={i18n("ai_dict_prompt", "AI词典提示词")}
                    onChange={handlePromptChange}
                  >
                    {dictionaryPromptOptions.map((prompt) => (
                      <MenuItem key={prompt.slug} value={prompt.slug}>
                        {getPromptDisplayName(prompt, i18n)}
                      </MenuItem>
                    ))}
                  </Select>
                </Grid>
              </Grid>
            </Box>
          )}
          {thinkingParam && (
            <Box>
              <Grid container spacing={2} columns={12}>
                <Grid item xs={12} sm={12} md={6} lg={3}>
                  <Select
                    fullWidth
                    size="small"
                    name="thinkingMode"
                    value={thinkingMode}
                    label={i18n("thinking_mode")}
                    onChange={handleChange}
                    helperText={i18n("thinking_mode_helper")}
                  >
                    <MenuItem value="auto">
                      {i18n("thinking_mode_default")}
                    </MenuItem>
                    <MenuItem value="enabled">
                      {i18n("thinking_mode_enabled")}
                    </MenuItem>
                    {thinkingParam.disableSupported !== false && (
                      <MenuItem value="disabled">
                        {i18n("thinking_mode_disabled")}
                      </MenuItem>
                    )}
                  </Select>
                </Grid>
                {thinkingMode === "enabled" && thinkingParam.efforts && (
                  <Grid item xs={12} sm={12} md={6} lg={3}>
                    <Select
                      fullWidth
                      size="small"
                      name="thinkingEffort"
                      value={thinkingEffort}
                      label={i18n("thinking_effort")}
                      onChange={handleChange}
                    >
                      {thinkingParam.efforts.map((e) => (
                        <MenuItem key={e.value} value={e.value}>
                          {e.label}
                        </MenuItem>
                      ))}
                      <MenuItem value="_default">
                        {i18n("thinking_effort_default")}
                      </MenuItem>
                    </Select>
                  </Grid>
                )}
              </Grid>
            </Box>
          )}
          {showMore && (
            <>
              <Box>
                <Grid container spacing={2} columns={12}>
                  <Grid item xs={12} sm={12} md={6} lg={3}>
                    <Select
                      fullWidth
                      size="small"
                      name="placeholder"
                      value={placeholder}
                      label={i18n("api_placeholder")}
                      onChange={handleChange}
                    >
                      {BUILTIN_PLACEHOLDERS.map((item) => (
                        <MenuItem key={item} value={item}>
                          {item}
                        </MenuItem>
                      ))}
                    </Select>
                  </Grid>
                  <Grid item xs={12} sm={12} md={6} lg={3}>
                    <Select
                      fullWidth
                      size="small"
                      name="placetag"
                      value={placetag}
                      label={i18n("api_placetag")}
                      onChange={handleChange}
                    >
                      {BUILTIN_PLACETAGS.map((item) => (
                        <MenuItem key={item} value={item}>
                          {`<${item}>`}
                        </MenuItem>
                      ))}
                    </Select>
                  </Grid>
                  <Grid item xs={12} sm={12} md={6} lg={3}>
                    <Select
                      fullWidth
                      size="small"
                      name="placetagFormat"
                      value={placetagFormat}
                      label={i18n("placetag_format") || "占位符格式"}
                      onChange={handleChange}
                    >
                      <MenuItem value="compact">
                        {i18n("format_compact") || "简洁格式 <a1>"}
                      </MenuItem>
                      <MenuItem value="attribute">
                        {i18n("format_attribute") || "属性格式 <a i=1>"}
                      </MenuItem>
                    </Select>
                  </Grid>
                </Grid>
              </Box>

              <>
                {" "}
                <CodeField
                  size="small"
                  label={i18n("custom_header")}
                  name="customHeader"
                  value={customHeader}
                  onChange={handleChange}
                  maxRows={10}
                  helperText={i18n("custom_header_help")}
                />
                <CodeField
                  size="small"
                  label={i18n("custom_body")}
                  name="customBody"
                  value={customBody}
                  onChange={handleChange}
                  maxRows={10}
                  helperText={i18n("custom_body_help")}
                />
              </>

              {apiType !== OPT_TRANS_CUSTOMIZE && (
                <>
                  <CodeField
                    size="small"
                    label={"Request Hook"}
                    name="reqHook"
                    value={reqHook}
                    onChange={handleChange}
                    maxRows={10}
                    FormHelperTextProps={{
                      component: "div",
                    }}
                    helperText={
                      <Box component="pre" sx={{ overflowX: "auto" }}>
                        {i18n("request_hook_helper")}
                      </Box>
                    }
                  />
                  <CodeField
                    size="small"
                    label={"Response Hook"}
                    name="resHook"
                    value={resHook}
                    onChange={handleChange}
                    maxRows={10}
                    FormHelperTextProps={{
                      component: "div",
                    }}
                    helperText={
                      <Box component="pre" sx={{ overflowX: "auto" }}>
                        {i18n("response_hook_helper")}
                      </Box>
                    }
                  />
                </>
              )}
            </>
          )}
          <Stack
            direction="row"
            alignItems="center"
            spacing={1.5}
            useFlexGap
            flexWrap="wrap"
          >
            <Button size="small" variant="outlined" onClick={handleReset}>
              {i18n("restore_default")}
            </Button>
            <Button size="small" variant="outlined" onClick={handleCopy}>
              {i18n("copy_api")}
            </Button>
            <Button
              size="small"
              variant="outlined"
              color="error"
              onClick={handleDelete}
            >
              {i18n("delete")}
            </Button>
            <FormControlLabel
              control={
                <Switch
                  size="small"
                  checked={sortOrder === -1}
                  onChange={(e) => {
                    setFormData((prev) => {
                      const nextData = {
                        ...(prev?.apiSlug === apiSlug ? prev : api || {}),
                        sortOrder: e.target.checked ? -1 : 0,
                      };
                      return nextData;
                    });
                  }}
                  disabled={isDisabled}
                />
              }
              label={i18n("is_pinned")}
            />
            <ShowMoreButton showMore={showMore} onChange={setShowMore} />
          </Stack>
        </Stack>
      </AdvancedSettings>
    </Stack>
  );
}

function ApiListItem({
  api,
  selected,
  bulkMode,
  checked,
  dragging,
  dragOver,
  onSelect,
  onCheck,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
}) {
  const i18n = useI18n();
  const handleContentClick = (event) => {
    if (bulkMode) {
      onCheck(event, api.apiSlug);
      return;
    }

    onSelect();
  };

  return (
    <ListItem
      disablePadding
      onDragOver={onDragOver}
      onDragEnter={onDragOver}
      onDrop={onDrop}
      sx={(theme) => ({
        display: "grid",
        gridTemplateColumns: bulkMode
          ? `${API_LIST_CONTROL_SIZE}px minmax(0, 1fr)`
          : "minmax(0, 1fr)",
        columnGap: API_LIST_CONTROL_GAP,
        alignItems: "center",
        minHeight: 44,
        px: 1,
        opacity: dragging ? 0.45 : 1,
        borderTop: dragOver
          ? `2px solid ${theme.palette.primary.main}`
          : "2px solid transparent",
      })}
    >
      {bulkMode && (
        <Checkbox
          size="small"
          checked={checked}
          onClick={(e) => e.stopPropagation()}
          onChange={(event) => onCheck(event, api.apiSlug)}
          inputProps={{
            "aria-label": api.apiName || api.apiType,
          }}
          sx={{
            ...apiListControlSx,
            p: 0,
            alignSelf: "center",
          }}
        />
      )}
      <ListItemButton
        aria-label={api.apiName || api.apiType}
        selected={bulkMode ? checked : selected}
        onClick={handleContentClick}
        sx={(theme) => ({
          gap: 1,
          minWidth: 0,
          minHeight: 40,
          py: 0.75,
          px: 1,
          borderRadius: "8px",
          transition: "background-color 140ms ease, color 140ms ease",
          "& .drag-handle": {
            opacity: 0.28,
            transition: "opacity 140ms ease",
          },
          "&:hover .drag-handle": {
            opacity: 0.85,
          },
          "&.Mui-selected": {
            bgcolor:
              theme.palette.mode === "dark"
                ? "rgba(255, 255, 255, 0.08)"
                : "rgba(196, 98, 60, 0.1)",
            color: theme.palette.text.primary,
            boxShadow: `inset 3px 0 0 ${theme.palette.primary.main}`,
            "&:hover": {
              bgcolor:
                theme.palette.mode === "dark"
                  ? "rgba(255, 255, 255, 0.11)"
                  : "rgba(196, 98, 60, 0.14)",
            },
          },
        })}
      >
        <Tooltip title={i18n("drag_to_reorder", "拖动调整顺序")}>
          <Box
            className="drag-handle"
            draggable
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
            onClick={(e) => e.stopPropagation()}
            sx={{
              ...apiListControlSx,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              color: "text.secondary",
              cursor: "grab",
              "&:active": {
                cursor: "grabbing",
              },
            }}
          >
            <DragIndicatorIcon fontSize="small" />
          </Box>
        </Tooltip>
        <ApiProviderIcon apiType={api.apiType} disabled={api.isDisabled} />
        <Typography
          sx={{
            minWidth: 0,
            flex: 1,
            fontSize: "0.92rem",
            fontWeight: selected ? 600 : 400,
            opacity: api.isDisabled ? 0.48 : 1,
            overflowWrap: "anywhere",
          }}
        >
          {api.apiName || api.apiType}
        </Typography>
        <Box
          sx={(theme) => ({
            width: 7,
            height: 7,
            borderRadius: "50%",
            flexShrink: 0,
            bgcolor: api.isDisabled
              ? theme.palette.action.disabled
              : theme.palette.primary.main,
            opacity: api.isDisabled ? 0.45 : 0.85,
          })}
        />
      </ListItemButton>
    </ListItem>
  );
}

export default function Apis() {
  const i18n = useI18n();
  const {
    transApis,
    addApi,
    deleteApi,
    deleteApis,
    pinApis,
    disableApis,
    enableApis,
    copyApi,
    alphaSortApis,
    reorderApis,
  } = useApiList();
  const confirm = useConfirm();

  const [alphaSortDir, setAlphaSortDir] = useState("asc");
  const [detailKey, setDetailKey] = useState(0);
  const [selectedApiSlug, setSelectedApiSlug] = useState(() => {
    if (typeof window === "undefined") return "";
    try {
      return window.sessionStorage.getItem(API_SELECTION_STORAGE_KEY) || "";
    } catch (err) {
      return "";
    }
  });
  const [bulkMode, setBulkMode] = useState(false);
  const [checkedApiSlugs, setCheckedApiSlugs] = useState([]);
  const [draggingApiSlug, setDraggingApiSlug] = useState("");
  const [dragOverApiSlug, setDragOverApiSlug] = useState("");
  const detailPanelRef = useRef(null);

  const apiTypes = useMemo(
    () =>
      OPT_ALL_TRANS_TYPES.map((type) => ({
        type,
        label: type,
      })),
    []
  );

  const apiItems = useMemo(
    () => transApis.map((api) => ({ api })),
    [transApis]
  );

  const apiSlugList = useMemo(
    () => apiItems.map(({ api }) => api.apiSlug),
    [apiItems]
  );

  const checkedApiSlugSet = useMemo(
    () => new Set(checkedApiSlugs),
    [checkedApiSlugs]
  );

  const checkedApiCount = checkedApiSlugs.length;
  const hasCheckedApis = checkedApiCount > 0;
  const allApisChecked =
    apiItems.length > 0 && checkedApiCount === apiItems.length;

  useEffect(() => {
    if (apiItems.length === 0) {
      setSelectedApiSlug("");
      return;
    }

    const selectedApiExists = apiItems.some(
      ({ api }) => api.apiSlug === selectedApiSlug
    );

    if (!selectedApiExists) {
      setSelectedApiSlug(apiItems[0].api.apiSlug);
    }
  }, [apiItems, selectedApiSlug]);

  // 保留 API 详情页当前选择，返回设置页或刷新选项页时恢复上次位置。
  useEffect(() => {
    if (typeof window === "undefined" || !selectedApiSlug) return;
    try {
      window.sessionStorage.setItem(API_SELECTION_STORAGE_KEY, selectedApiSlug);
    } catch (err) {
      // sessionStorage 受限时不影响 API 配置本身的保存。
    }
  }, [selectedApiSlug]);

  useEffect(() => {
    setCheckedApiSlugs((prev) => {
      if (prev.length === 0) {
        return prev;
      }

      const apiSlugSet = new Set(apiSlugList);
      const next = prev.filter((apiSlug) => apiSlugSet.has(apiSlug));

      return next.length === prev.length ? prev : next;
    });
  }, [apiSlugList]);

  const selectedApiItem = useMemo(
    () => apiItems.find(({ api }) => api.apiSlug === selectedApiSlug),
    [apiItems, selectedApiSlug]
  );

  useLayoutEffect(() => {
    detailPanelRef.current?.scrollTo({ top: 0 });
  }, [selectedApiSlug]);

  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleMenuItemClick = (apiType) => {
    addApi(apiType);
    handleClose();
  };

  const handleCheckApi = useCallback((event, apiSlug) => {
    event.stopPropagation();
    setCheckedApiSlugs((prev) =>
      prev.includes(apiSlug)
        ? prev.filter((item) => item !== apiSlug)
        : [...prev, apiSlug]
    );
  }, []);

  const handleToggleAllApis = useCallback(() => {
    setCheckedApiSlugs((prev) =>
      apiSlugList.length > 0 && prev.length === apiSlugList.length
        ? []
        : apiSlugList
    );
  }, [apiSlugList]);

  const handleToggleBulkMode = useCallback(() => {
    setBulkMode((prev) => {
      if (prev) {
        setCheckedApiSlugs([]);
      }

      return !prev;
    });
  }, []);

  const handlePinCheckedApis = useCallback(() => {
    pinApis(checkedApiSlugs);
    setDetailKey((key) => key + 1);
  }, [checkedApiSlugs, pinApis]);

  const handleEnableCheckedApis = useCallback(() => {
    enableApis(checkedApiSlugs);
    setDetailKey((key) => key + 1);
  }, [checkedApiSlugs, enableApis]);

  const handleDisableCheckedApis = useCallback(() => {
    disableApis(checkedApiSlugs);
    setDetailKey((key) => key + 1);
  }, [checkedApiSlugs, disableApis]);

  const handleDeleteCheckedApis = useCallback(async () => {
    const isConfirmed = await confirm({
      message: i18n(
        "delete_selected_apis_confirm",
        "Delete {count} selected interfaces?"
      ).replace("{count}", checkedApiCount),
      confirmText: i18n("delete"),
      cancelText: i18n("cancel"),
    });

    if (isConfirmed) {
      deleteApis(checkedApiSlugs);
      setCheckedApiSlugs([]);
      setDetailKey((key) => key + 1);
    }
  }, [checkedApiCount, checkedApiSlugs, confirm, deleteApis, i18n]);

  const handleDragStart = useCallback((event, apiSlug) => {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", apiSlug);
    setDraggingApiSlug(apiSlug);
  }, []);

  const handleDragOver = useCallback(
    (event, apiSlug) => {
      if (!draggingApiSlug || draggingApiSlug === apiSlug) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = "move";
      setDragOverApiSlug(apiSlug);
    },
    [draggingApiSlug]
  );

  const handleDrop = useCallback(
    (event, apiSlug) => {
      event.preventDefault();
      const activeSlug =
        draggingApiSlug || event.dataTransfer.getData("text/plain");

      if (activeSlug && activeSlug !== apiSlug) {
        reorderApis(activeSlug, apiSlug);
      }

      setDraggingApiSlug("");
      setDragOverApiSlug("");
    },
    [draggingApiSlug, reorderApis]
  );

  const handleDragEnd = useCallback(() => {
    setDraggingApiSlug("");
    setDragOverApiSlug("");
  }, []);

  return (
    <Box>
      <Stack spacing={1}>
        <PageHeading
          title={i18n("translation_services", "翻译服务")}
          description={i18n(
            "translation_services_help",
            "选择翻译引擎，配置连接和请求方式。"
          )}
        />

        <Box>
          <Box sx={{ mb: 2 }}>
            <Button
              size="small"
              id="add-api-button"
              variant="contained"
              onClick={handleClick}
              aria-controls={open ? "add-api-menu" : undefined}
              aria-haspopup="true"
              aria-expanded={open ? "true" : undefined}
              endIcon={<KeyboardArrowDownIcon />}
              startIcon={<AddIcon />}
            >
              {i18n("add")}
            </Button>
            <AdvancedSettings
              title={i18n("manage_service_list", "管理服务列表")}
            >
              <Stack
                direction="row"
                spacing={1.5}
                useFlexGap
                flexWrap="wrap"
                sx={{ pb: 1 }}
              >
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => {
                    const newDir = alphaSortDir === "asc" ? "desc" : "asc";
                    setAlphaSortDir(newDir);
                    setDetailKey((k) => k + 1);
                    alphaSortApis(newDir);
                  }}
                  startIcon={<SwapVertIcon />}
                >
                  {i18n("sort_alphabetically")}
                </Button>
                <Button
                  size="small"
                  variant={bulkMode ? "contained" : "outlined"}
                  onClick={handleToggleBulkMode}
                >
                  {i18n("bulk_actions")}
                </Button>
                {bulkMode && (
                  <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                    <Button
                      size="small"
                      variant="outlined"
                      disabled={apiItems.length === 0}
                      onClick={handleToggleAllApis}
                    >
                      {allApisChecked
                        ? i18n("deselect_all")
                        : i18n("select_all")}
                    </Button>
                    <Button
                      size="small"
                      variant="outlined"
                      disabled={!hasCheckedApis}
                      onClick={handlePinCheckedApis}
                      startIcon={<PushPinIcon />}
                    >
                      {i18n("pin_to_top")}
                    </Button>
                    <Button
                      size="small"
                      variant="outlined"
                      disabled={!hasCheckedApis}
                      onClick={handleEnableCheckedApis}
                      startIcon={<CheckCircleOutlineIcon />}
                    >
                      {i18n("enable")}
                    </Button>
                    <Button
                      size="small"
                      variant="outlined"
                      disabled={!hasCheckedApis}
                      onClick={handleDisableCheckedApis}
                      startIcon={<BlockIcon />}
                    >
                      {i18n("disable")}
                    </Button>
                    <Button
                      size="small"
                      variant="outlined"
                      color="error"
                      disabled={!hasCheckedApis}
                      onClick={handleDeleteCheckedApis}
                      startIcon={<DeleteIcon />}
                    >
                      {i18n("delete")}
                    </Button>
                  </Stack>
                )}
              </Stack>
            </AdvancedSettings>
          </Box>
          <Menu
            id="add-api-menu"
            anchorEl={anchorEl}
            open={open}
            onClose={handleClose}
            MenuListProps={{
              "aria-labelledby": "add-api-button",
            }}
          >
            {apiTypes.map((apiOption) => (
              <MenuItem
                key={apiOption.type}
                onClick={() => handleMenuItemClick(apiOption.type)}
                sx={{ gap: 1 }}
              >
                <ApiProviderIcon apiType={apiOption.type} />
                <Box component="span" sx={{ flex: 1 }}>
                  {apiOption.label}
                </Box>
                {API_SPE_TYPES.sponsors.has(apiOption.type) && (
                  <StarIcon color="warning" sx={{ marginLeft: "0.2em" }} />
                )}
              </MenuItem>
            ))}
          </Menu>
        </Box>

        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            gap: { xs: 2, md: 4 },
            alignItems: "flex-start",
          }}
        >
          <Box
            sx={(theme) => ({
              width: { xs: "100%", md: 220 },
              flex: { xs: "0 0 auto", md: "0 0 220px" },
              height: { md: "100%" },
              overflowY: "auto",
              p: 0.75,
              borderRadius: "10px",
              border: `1px solid ${theme.palette.divider}`,
              bgcolor:
                theme.palette.mode === "dark"
                  ? "rgba(255, 255, 255, 0.025)"
                  : "rgba(0, 0, 0, 0.018)",
            })}
          >
            <List disablePadding>
              {apiItems.map(({ api }) => (
                <ApiListItem
                  key={api.apiSlug}
                  api={api}
                  selected={api.apiSlug === selectedApiSlug}
                  bulkMode={bulkMode}
                  checked={checkedApiSlugSet.has(api.apiSlug)}
                  dragging={api.apiSlug === draggingApiSlug}
                  dragOver={api.apiSlug === dragOverApiSlug}
                  onSelect={() => setSelectedApiSlug(api.apiSlug)}
                  onCheck={handleCheckApi}
                  onDragStart={(event) => handleDragStart(event, api.apiSlug)}
                  onDragOver={(event) => handleDragOver(event, api.apiSlug)}
                  onDrop={(event) => handleDrop(event, api.apiSlug)}
                  onDragEnd={handleDragEnd}
                />
              ))}
            </List>
          </Box>
          <Box
            ref={detailPanelRef}
            sx={{
              flex: 1,
              minWidth: 0,
              p: 0,
              boxSizing: "border-box",
              height: { md: "100%" },
              overflowY: { md: "auto" },
              scrollbarGutter: { md: "stable" },
              overscrollBehavior: "contain",
            }}
          >
            {selectedApiItem && (
              <ApiFields
                key={detailKey}
                apiSlug={selectedApiItem.api.apiSlug}
                deleteApi={deleteApi}
                copyApi={copyApi}
              />
            )}
          </Box>
        </Box>
      </Stack>
    </Box>
  );
}
