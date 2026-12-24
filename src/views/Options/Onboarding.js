import { useEffect, useRef, useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import Select from "@mui/material/Select";
import Stack from "@mui/material/Stack";
import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";
import Stepper from "@mui/material/Stepper";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";
import { useNavigate } from "react-router-dom";
import {
  API_SPE_TYPES,
  DEFAULT_API_LIST,
  DEFAULT_SUBTITLE_SETTING,
  GLOBAL_KEY,
  GLOBAL_RULE,
  OPT_LANGS_FROM,
  OPT_LANGS_TO,
  OPT_TRANS_CUSTOMIZE,
  OPT_TRANS_DEEPSEEK,
  OPT_TRANS_OPENAI,
  STOKEY_ONBOARDING,
} from "../../config";
import { useI18n } from "../../hooks/I18n";
import { useSetting } from "../../hooks/Setting";
import { resolveApiPromptSettings } from "../../config/prompt";
import { getRulesWithDefault, setRules, storage } from "../../libs/storage";
import { fetchModelList } from "../../libs/modelList";
import { apiTranslate } from "../../services";
import { tokens } from "../../ui/theme/tokens";

const PROVIDER_TYPES = [
  OPT_TRANS_DEEPSEEK,
  OPT_TRANS_OPENAI,
  OPT_TRANS_CUSTOMIZE,
].filter((apiType) => API_SPE_TYPES.ai.has(apiType));

const isLanguage = (language) =>
  OPT_LANGS_TO.some(([code]) => code === language);

function getBrowserTargetLanguage(uiLang) {
  if (uiLang === "zh_TW") return "zh-TW";
  if (uiLang === "zh") return "zh-CN";
  return isLanguage(uiLang) ? uiLang : "en";
}

function findProviderConfig(setting, apiType, preferredSlug) {
  const stored = (setting?.transApis || []).find(
    (api) =>
      api.apiType === apiType &&
      (api.apiSlug === preferredSlug || api.apiSlug === apiType)
  );
  const fallback = DEFAULT_API_LIST.find((api) => api.apiType === apiType);
  return { ...(fallback || {}), ...(stored || fallback || {}) };
}

function redactError(error, api) {
  let message = String(error?.message || "").slice(0, 500);
  [api?.key, api?.url, api?.modelListUrl].filter(Boolean).forEach((secret) => {
    message = message.split(secret).join("[hidden]");
  });
  return message.slice(0, 240);
}

export default function Onboarding() {
  const i18n = useI18n();
  const theme = useTheme();
  const navigate = useNavigate();
  const { setting, updateSetting } = useSetting();
  const settingRef = useRef(setting);
  settingRef.current = setting;
  const [step, setStep] = useState(0);
  const [fromLang, setFromLang] = useState("auto");
  const [toLang, setToLang] = useState("zh-CN");
  const [providerType, setProviderType] = useState(PROVIDER_TYPES[0]);
  const [providerSlug, setProviderSlug] = useState(PROVIDER_TYPES[0]);
  const [apiDraft, setApiDraft] = useState(() =>
    findProviderConfig(setting, PROVIDER_TYPES[0])
  );
  const [modelOptions, setModelOptions] = useState([]);
  const [requestBusy, setRequestBusy] = useState(false);
  const [message, setMessage] = useState(null);
  const [exampleTranslation, setExampleTranslation] = useState("");
  const [translatedExampleSource, setTranslatedExampleSource] = useState("");
  const [onboardingState, setOnboardingState] = useState(null);
  const [isReady, setIsReady] = useState(false);

  const copy = (key, fallback) => i18n(key, fallback);
  const targetOptions = OPT_LANGS_TO;
  const sourceOptions = OPT_LANGS_FROM;
  const savedProvider = (setting?.transApis || []).find(
    (api) => api.apiSlug === providerSlug && !api.isDisabled
  );
  const canTranslateExample = Boolean(
    savedProvider?.url &&
      savedProvider?.model &&
      (savedProvider?.key || savedProvider?.apiType === OPT_TRANS_CUSTOMIZE)
  );

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [savedOnboarding, rules] = await Promise.all([
          storage.getObj(STOKEY_ONBOARDING),
          getRulesWithDefault(),
        ]);
        if (!active) return;

        const globalRule =
          rules.find((rule) => rule?.pattern === GLOBAL_KEY) || GLOBAL_RULE;
        const currentSetting = settingRef.current;
        const initialTarget =
          savedOnboarding?.status === "pending" &&
          globalRule.toLang === GLOBAL_RULE.toLang &&
          isLanguage(savedOnboarding.initialTargetLang)
            ? savedOnboarding.initialTargetLang
            : isLanguage(globalRule.toLang)
              ? globalRule.toLang
              : isLanguage(currentSetting?.subtitleSetting?.toLang)
                ? currentSetting.subtitleSetting.toLang
                : getBrowserTargetLanguage(currentSetting?.uiLang);
        const selectedApi = (currentSetting?.transApis || []).find(
          (api) =>
            api.apiSlug === globalRule.apiSlug &&
            !api.isDisabled &&
            API_SPE_TYPES.ai.has(api.apiType)
        );
        const fallbackApi = (currentSetting?.transApis || []).find(
          (api) => API_SPE_TYPES.ai.has(api.apiType) && !api.isDisabled
        );
        const activeApi = selectedApi || fallbackApi;
        const initialProviderType = PROVIDER_TYPES.includes(activeApi?.apiType)
          ? activeApi.apiType
          : PROVIDER_TYPES[0];
        const initialProvider =
          activeApi || findProviderConfig(currentSetting, initialProviderType);

        setFromLang(
          globalRule.fromLang !== GLOBAL_KEY &&
            OPT_LANGS_FROM.some(([code]) => code === globalRule.fromLang)
            ? globalRule.fromLang
            : currentSetting?.tranboxSetting?.fromLang || "auto"
        );
        setToLang(initialTarget);
        setProviderType(initialProviderType);
        setProviderSlug(initialProvider?.apiSlug || initialProviderType);
        setApiDraft(initialProvider);
        setStep(
          savedOnboarding?.status === "pending"
            ? Math.min(2, Math.max(0, Number(savedOnboarding.step) || 0))
            : 0
        );
        setOnboardingState(savedOnboarding);
      } catch {
        setMessage({
          severity: "error",
          text: "设置未能保存，请重试 / Settings could not be saved.",
        });
      } finally {
        if (active) setIsReady(true);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const saveProgress = async (nextStep, status = "pending") => {
    const next = {
      ...(onboardingState || {}),
      status,
      step: nextStep,
      initialTargetLang:
        onboardingState?.initialTargetLang ||
        getBrowserTargetLanguage(setting?.uiLang),
    };
    setOnboardingState(next);
    await storage.setObj(STOKEY_ONBOARDING, next);
    setStep(nextStep);
  };

  const skipOnboarding = async () => {
    try {
      await saveProgress(step, "complete");
      navigate("/");
    } catch {
      setMessage({
        severity: "error",
        text: copy("onboarding_error_save", "设置未能保存，请重试。"),
      });
    }
  };

  const saveGlobalRuleFields = async (fields) => {
    const rules = await getRulesWithDefault();
    const globalIndex = rules.findIndex((rule) => rule?.pattern === GLOBAL_KEY);
    const baseRule = globalIndex >= 0 ? rules[globalIndex] : GLOBAL_RULE;
    const nextRule = { ...baseRule, ...fields, pattern: GLOBAL_KEY };
    const nextRules = [...rules];
    if (globalIndex >= 0) nextRules[globalIndex] = nextRule;
    else nextRules.unshift(nextRule);
    await setRules(nextRules);
  };

  const saveLanguageSettings = async () => {
    const nextSetting = await updateSetting((current) => ({
      ...current,
      tranboxSetting: {
        ...(current?.tranboxSetting || {}),
        fromLang,
        toLang,
      },
      subtitleSetting: {
        ...(current?.subtitleSetting || DEFAULT_SUBTITLE_SETTING),
        toLang,
      },
    }));
    if (!nextSetting) throw new Error("settings-save-failed");
    await saveGlobalRuleFields({ fromLang, toLang });
  };

  const saveProviderSettings = async () => {
    const savedApi = {
      ...apiDraft,
      apiSlug: providerSlug,
      apiName: apiDraft.apiName || providerType,
      apiType: providerType,
      isDisabled: false,
    };
    const nextSetting = await updateSetting((current) => {
      const apis = Array.isArray(current?.transApis) ? current.transApis : [];
      const existingIndex = apis.findIndex(
        (api) => api.apiSlug === providerSlug
      );
      const nextApis = [...apis];
      if (existingIndex >= 0) nextApis[existingIndex] = savedApi;
      else nextApis.push(savedApi);
      return {
        ...current,
        transApis: nextApis,
        tranboxSetting: {
          ...(current?.tranboxSetting || {}),
          apiSlugs: [providerSlug],
          fromLang,
          toLang,
        },
        subtitleSetting: {
          ...(current?.subtitleSetting || DEFAULT_SUBTITLE_SETTING),
          apiSlug: providerSlug,
          toLang,
        },
      };
    });
    if (!nextSetting) throw new Error("settings-save-failed");
    await saveGlobalRuleFields({ apiSlug: providerSlug, fromLang, toLang });
    setApiDraft(savedApi);
  };

  const handleStepAction = async (action) => {
    setMessage(null);
    try {
      if (action === "back-to-service") {
        await saveProgress(1);
        return;
      }
      if (step === 0) {
        await saveLanguageSettings();
        await saveProgress(1);
      } else if (step === 1 && action === "skip") {
        await saveProgress(2);
      } else if (step === 1) {
        if (
          !apiDraft.url?.trim() ||
          !apiDraft.model?.trim() ||
          (providerType !== OPT_TRANS_CUSTOMIZE && !apiDraft.key?.trim())
        ) {
          setMessage({
            severity: "error",
            text: copy(
              "onboarding_error_required",
              "请填写 Endpoint、模型和所需的 API Key。"
            ),
          });
          return;
        }
        await saveLanguageSettings();
        await saveProviderSettings();
        await saveProgress(2);
      } else {
        await saveLanguageSettings();
        await saveProgress(2, "complete");
        navigate("/");
      }
    } catch {
      setMessage({
        severity: "error",
        text: copy("onboarding_error_save", "设置未能保存，请重试。"),
      });
    }
  };

  const updateDraft = (field) => (event) => {
    setApiDraft((current) => ({ ...current, [field]: event.target.value }));
    setMessage(null);
    setTranslatedExampleSource("");
    setExampleTranslation("");
  };

  const handleProviderChange = (event) => {
    const nextType = event.target.value;
    const existing = (setting?.transApis || []).find(
      (api) => api.apiType === nextType && !api.isDisabled
    );
    const nextApi = existing || findProviderConfig(setting, nextType);
    setProviderType(nextType);
    setProviderSlug(nextApi.apiSlug || nextType);
    setApiDraft(nextApi);
    setModelOptions([]);
    setMessage(null);
    setTranslatedExampleSource("");
    setExampleTranslation("");
  };

  const runProviderRequest = async (mode) => {
    if (
      !apiDraft.url?.trim() ||
      !apiDraft.model?.trim() ||
      (providerType !== OPT_TRANS_CUSTOMIZE && !apiDraft.key?.trim())
    ) {
      setMessage({
        severity: "error",
        text: copy(
          "onboarding_error_required",
          "请填写 Endpoint、模型和所需的 API Key。"
        ),
      });
      return;
    }

    setRequestBusy(true);
    setMessage(null);
    try {
      const apiSetting = resolveApiPromptSettings(
        {
          ...apiDraft,
          apiSlug: providerSlug,
          apiType: providerType,
        },
        setting?.prompts,
        setting?.subtitleSetting
      );
      const exampleTarget = toLang === "en" ? "en" : toLang;
      const exampleFrom = exampleTarget === "en" ? "zh-CN" : "en";
      const exampleText =
        exampleFrom === "zh-CN"
          ? "微小的习惯能让我们更容易每天重新翻开一本书。"
          : "Small habits make it easier to return to a book each day.";
      const { trText } = await apiTranslate({
        text: exampleText,
        fromLang: exampleFrom,
        toLang: exampleTarget,
        apiSetting,
        useCache: false,
        usePool: false,
      });
      if (!trText) throw new Error("empty translation");
      if (mode === "example") {
        setTranslatedExampleSource(exampleText);
        setExampleTranslation(trText);
      }
      setMessage({
        severity: "success",
        text: copy(
          mode === "example"
            ? "onboarding_translation_success"
            : "onboarding_connection_success",
          mode === "example" ? "示例翻译完成。" : "连接成功，译文已返回。"
        ),
      });
    } catch (error) {
      const safeMessage = redactError(error, apiDraft);
      setMessage({
        severity: "error",
        text:
          safeMessage ||
          copy(
            "onboarding_error_request",
            "请求失败，请检查 Endpoint、模型和密钥。"
          ),
      });
    } finally {
      setRequestBusy(false);
    }
  };

  const handleLoadModels = async () => {
    if (!apiDraft.modelListUrl?.trim() || !apiDraft.key?.trim()) {
      setMessage({
        severity: "error",
        text: copy(
          "onboarding_error_required",
          "请填写模型列表 Endpoint 和 API Key。"
        ),
      });
      return;
    }
    setRequestBusy(true);
    setMessage(null);
    try {
      const models = await fetchModelList({
        apiType: providerType,
        modelListUrl: apiDraft.modelListUrl,
        key: apiDraft.key,
        httpTimeout: setting?.httpTimeout,
      });
      setModelOptions(models);
      if (!models.length) {
        setMessage({
          severity: "error",
          text: copy(
            "onboarding_error_no_models",
            "没有读取到模型，请检查模型列表 Endpoint，或直接填写模型名称。"
          ),
        });
      } else {
        setMessage({
          severity: "success",
          text: copy("onboarding_models_loaded", "已读取模型列表。"),
        });
      }
    } catch (error) {
      const safeMessage = redactError(error, apiDraft);
      setMessage({
        severity: "error",
        text:
          safeMessage ||
          copy(
            "onboarding_error_request",
            "请求失败，请检查 Endpoint、模型和密钥。"
          ),
      });
    } finally {
      setRequestBusy(false);
    }
  };

  if (!isReady) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          bgcolor: "background.default",
        }}
      >
        <CircularProgress size={24} />
      </Box>
    );
  }

  const heading = [
    copy("onboarding_language_step", "语言"),
    copy("onboarding_service_step", "翻译服务"),
    copy("onboarding_experience_step", "开始体验"),
  ];
  const surfaceColor = theme.palette.background.paper;
  const labelSx = {
    color: theme.palette.text.secondary,
    fontSize: tokens.font.sizeCaption,
    letterSpacing: tokens.font.trackingCaption,
    fontWeight: tokens.font.weightSemibold,
  };

  return (
    <Box
      component="main"
      className="lf-options"
      sx={{
        minHeight: "100vh",
        px: { xs: 2, sm: 4 },
        py: { xs: 3, sm: 6 },
        bgcolor: "background.default",
      }}
    >
      <Box sx={{ width: "100%", maxWidth: 760, mx: "auto" }}>
        <Stack spacing={3}>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="flex-start"
            gap={2}
          >
            <Box>
              <Typography
                component="div"
                sx={{
                  color: "text.secondary",
                  fontFamily: tokens.font.display,
                  fontSize: tokens.font.sizeBody,
                  fontWeight: tokens.font.weightMedium,
                  letterSpacing: "0.02em",
                }}
              >
                LingoFlow{" "}
                <Box component="span" sx={{ color: "text.disabled" }}>
                  · 灵语
                </Box>
              </Typography>
              <Typography
                component="h1"
                sx={{
                  mt: 1,
                  fontFamily: tokens.font.display,
                  fontSize: { xs: 28, sm: tokens.font.sizeDisplay },
                  lineHeight: 1.2,
                  fontWeight: tokens.font.weightSemibold,
                  letterSpacing: tokens.font.trackingDisplay,
                  color: "text.primary",
                }}
              >
                {copy("onboarding_start", "快速开始")}
              </Typography>
              <Typography sx={{ mt: 1, color: "text.secondary" }}>
                {copy(
                  "onboarding_intro",
                  "用几步设好语言与翻译服务，开始双语阅读。"
                )}
              </Typography>
            </Box>
            <Button color="inherit" onClick={skipOnboarding}>
              {copy("onboarding_skip_all", "跳过引导")}
            </Button>
          </Stack>

          <Stepper
            activeStep={step}
            alternativeLabel
            sx={{
              "& .MuiStepIcon-root.Mui-active": {
                color: "primary.main",
              },
              "& .MuiStepIcon-root.Mui-completed": {
                color: "text.secondary",
                opacity: 0.72,
              },
              "& .MuiStepLabel-label": {
                fontFamily: tokens.font.body,
                fontSize: tokens.font.sizeCaption,
              },
            }}
          >
            {heading.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          <Paper
            elevation={0}
            sx={{
              p: { xs: 2.5, sm: 4 },
              bgcolor: surfaceColor,
              border: `1px solid ${theme.palette.divider}`,
              borderRadius: `${tokens.radius.md}px`,
              boxShadow: theme.shadows[1],
            }}
          >
            {message && (
              <Alert severity={message.severity} sx={{ mb: 3 }}>
                {message.text}
              </Alert>
            )}

            {step === 0 && (
              <Stack spacing={2.5}>
                <Typography sx={labelSx}>
                  {copy("onboarding_language_step", "语言")}
                </Typography>
                <FormControl fullWidth>
                  <InputLabel>
                    {copy("onboarding_source_language", "原文语言")}
                  </InputLabel>
                  <Select
                    label={copy("onboarding_source_language", "原文语言")}
                    value={fromLang}
                    onChange={(event) => setFromLang(event.target.value)}
                  >
                    {sourceOptions.map(([code, name]) => (
                      <MenuItem key={code} value={code}>
                        {name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <FormControl fullWidth>
                  <InputLabel>
                    {copy("onboarding_target_language", "目标语言")}
                  </InputLabel>
                  <Select
                    label={copy("onboarding_target_language", "目标语言")}
                    value={toLang}
                    onChange={(event) => {
                      setToLang(event.target.value);
                      setTranslatedExampleSource("");
                      setExampleTranslation("");
                    }}
                  >
                    {targetOptions.map(([code, name]) => (
                      <MenuItem key={code} value={code}>
                        {name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Stack>
            )}

            {step === 1 && (
              <Stack spacing={2}>
                <Typography sx={labelSx}>
                  {copy("onboarding_service_step", "翻译服务")}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {copy(
                    "onboarding_provider_note",
                    "可跳过此步。只有点击读取模型、测试连接或试译示例时才会发出请求。"
                  )}
                </Typography>
                <FormControl fullWidth>
                  <InputLabel>
                    {copy("onboarding_ai_provider", "AI 服务")}
                  </InputLabel>
                  <Select
                    label={copy("onboarding_ai_provider", "AI 服务")}
                    value={providerType}
                    onChange={handleProviderChange}
                  >
                    {PROVIDER_TYPES.map((apiType) => (
                      <MenuItem key={apiType} value={apiType}>
                        {apiType === OPT_TRANS_CUSTOMIZE
                          ? "Custom API"
                          : apiType}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <TextField
                  fullWidth
                  label={copy("onboarding_endpoint", "API Endpoint")}
                  value={apiDraft.url || ""}
                  onChange={updateDraft("url")}
                  autoComplete="url"
                  inputProps={{ spellCheck: false }}
                />
                <TextField
                  fullWidth
                  type="password"
                  label={copy("onboarding_api_key", "API Key")}
                  value={apiDraft.key || ""}
                  onChange={updateDraft("key")}
                  autoComplete="new-password"
                  helperText={copy(
                    "onboarding_key_note",
                    "密钥会保存在 LingoFlow 现有的本地设置中；不会显示在日志里。"
                  )}
                />
                <TextField
                  fullWidth
                  label={copy("onboarding_model", "模型")}
                  value={apiDraft.model || ""}
                  onChange={updateDraft("model")}
                  inputProps={{
                    list: "lingoflow-onboarding-models",
                    spellCheck: false,
                  }}
                />
                <datalist id="lingoflow-onboarding-models">
                  {modelOptions.map((model) => (
                    <option key={model} value={model} />
                  ))}
                </datalist>
                <TextField
                  fullWidth
                  label={copy(
                    "onboarding_model_list_url",
                    "模型列表 Endpoint（可选）"
                  )}
                  value={apiDraft.modelListUrl || ""}
                  onChange={updateDraft("modelListUrl")}
                  autoComplete="url"
                  inputProps={{ spellCheck: false }}
                />
                <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25}>
                  <Button
                    variant="outlined"
                    onClick={handleLoadModels}
                    disabled={requestBusy}
                    sx={{ minHeight: 42 }}
                  >
                    {requestBusy ? (
                      <CircularProgress size={18} />
                    ) : (
                      copy("onboarding_load_models", "读取模型")
                    )}
                  </Button>
                  <Button
                    variant="outlined"
                    onClick={() => runProviderRequest("connection")}
                    disabled={requestBusy}
                    sx={{ minHeight: 42 }}
                  >
                    {requestBusy ? (
                      <CircularProgress size={18} />
                    ) : (
                      copy("onboarding_test_connection", "测试连接")
                    )}
                  </Button>
                </Stack>
              </Stack>
            )}

            {step === 2 && (
              <Stack spacing={2.5}>
                <Typography sx={labelSx}>
                  {copy("onboarding_example_preview", "双语示例")}
                </Typography>
                <Box
                  sx={{
                    px: 2.5,
                    py: 2,
                    borderRadius: `${tokens.radius.sm}px`,
                    bgcolor: theme.palette.action.hover,
                    borderLeft: `2px solid ${theme.palette.divider}`,
                  }}
                >
                  <Typography sx={{ color: "text.primary", lineHeight: 1.7 }}>
                    {copy(
                      "onboarding_example_source",
                      "Small habits make it easier to return to a book each day."
                    )}
                  </Typography>
                  <Typography
                    sx={{ mt: 0.75, color: "text.secondary", lineHeight: 1.7 }}
                  >
                    {copy(
                      "onboarding_example_translation",
                      "微小的习惯能让我们更容易每天重新翻开一本书。"
                    )}
                  </Typography>
                </Box>
                {exampleTranslation && (
                  <Box
                    sx={{
                      px: 2.5,
                      py: 2,
                      border: `1px solid ${theme.palette.divider}`,
                      borderRadius: `${tokens.radius.sm}px`,
                    }}
                  >
                    <Typography sx={{ color: "text.primary", lineHeight: 1.7 }}>
                      {translatedExampleSource}
                    </Typography>
                    <Typography
                      sx={{ mt: 0.75, color: "text.secondary", lineHeight: 1.7 }}
                    >
                      {exampleTranslation}
                    </Typography>
                  </Box>
                )}
                {canTranslateExample ? (
                  <Button
                    variant="outlined"
                    onClick={() => runProviderRequest("example")}
                    disabled={requestBusy}
                    sx={{ alignSelf: "flex-start", minHeight: 42 }}
                  >
                    {requestBusy ? (
                      <CircularProgress size={18} />
                    ) : (
                      copy("onboarding_translate_example", "试译这段文字")
                    )}
                  </Button>
                ) : (
                  <Button
                    variant="text"
                    color="inherit"
                    onClick={() => handleStepAction("back-to-service")}
                    sx={{
                      alignSelf: "flex-start",
                      color: "text.secondary",
                      px: 0,
                      minWidth: 0,
                      "&:hover": {
                        bgcolor: "transparent",
                        color: "text.primary",
                        textDecoration: "underline",
                      },
                    }}
                  >
                    {copy("onboarding_configure_service", "去配置翻译服务")}
                  </Button>
                )}
                <Stack spacing={1.5} sx={{ pt: 1 }}>
                  {[
                    [
                      copy("web_translation", "网页双语翻译"),
                      copy(
                        "onboarding_page_help",
                        "网页双语：打开网页后，点击扩展图标并选择“翻译此页”。"
                      ),
                    ],
                    [
                      copy("selection_translate", "划词翻译"),
                      copy(
                        "onboarding_selection_help",
                        "划词翻译：选中一段文字，再点击出现的翻译按钮。"
                      ),
                    ],
                    [
                      copy("subtitle_translate", "YouTube 双语字幕"),
                      copy(
                        "onboarding_youtube_help",
                        "YouTube：打开带字幕的视频，LingoFlow 会按当前字幕设置显示双语字幕。"
                      ),
                    ],
                  ].map(([title, help], index) => (
                    <Box
                      key={title}
                      sx={{ display: "flex", gap: 1.5, alignItems: "baseline" }}
                    >
                      <Typography
                        component="span"
                        sx={{
                          color: "text.disabled",
                          fontVariantNumeric: "tabular-nums",
                          fontWeight: tokens.font.weightMedium,
                          fontSize: tokens.font.sizeCaption,
                        }}
                      >
                        0{index + 1}
                      </Typography>
                      <Box>
                        <Typography
                          sx={{ fontWeight: tokens.font.weightSemibold }}
                        >
                          {title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {help}
                        </Typography>
                      </Box>
                    </Box>
                  ))}
                </Stack>
              </Stack>
            )}

            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              sx={{
                mt: 4,
                pt: 2.5,
                borderTop: `1px solid ${theme.palette.divider}`,
              }}
            >
              <Button
                color="inherit"
                disabled={step === 0 || requestBusy}
                onClick={() => saveProgress(step - 1).catch(() => undefined)}
              >
                {copy("onboarding_back", "上一步")}
              </Button>
              {step === 1 && (
                <Button
                  color="inherit"
                  disabled={requestBusy}
                  onClick={() => handleStepAction("skip")}
                >
                  {copy("onboarding_skip_service", "暂时跳过")}
                </Button>
              )}
              <Button
                variant="contained"
                disabled={requestBusy}
                onClick={() =>
                  step === 2
                    ? handleStepAction("finish")
                    : handleStepAction("next")
                }
                sx={{ minWidth: 116, minHeight: 42 }}
              >
                {step === 2
                  ? copy("onboarding_finish", "开始使用")
                  : copy("onboarding_next", "继续")}
              </Button>
            </Stack>
          </Paper>
        </Stack>
      </Box>
    </Box>
  );
}
