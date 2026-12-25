# LingoFlow · 灵语

[中文](README.md) · [English](README.en.md)

<p align="center">
  <img src="./assets/readme/hero.svg" width="100%" alt="LingoFlow 灵语：保留原文，随时对照译文。网页、划词与 YouTube 字幕。">
</p>

<p align="center">
  <a href="https://chromewebstore.google.com/detail/nbpgdegeoknojoepckgojkomigbjacge"><img src="https://img.shields.io/badge/Chrome%20Web%20Store-v2.1.0-4285F4?style=flat-square&logo=googlechrome&logoColor=white" alt="Chrome Web Store"></a>
  <a href="https://microsoftedge.microsoft.com/addons/detail/ffilimokbadgomhmjipmgkkliamejndh"><img src="https://img.shields.io/badge/Edge%20Add--ons-v2.1.0-0078D7?style=flat-square&logo=microsoftedge&logoColor=white" alt="Microsoft Edge Add-ons"></a>
  <a href="https://github.com/Guivyn/lingoflow/releases/latest"><img src="https://img.shields.io/badge/GitHub%20Releases-v2.2.0-181717?style=flat-square&logo=github&logoColor=white" alt="GitHub Releases"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-GPL--3.0-blue?style=flat-square" alt="GPL-3.0"></a>
</p>

**一款开源的 Chromium 双语阅读扩展。** 在网页中直接对照原文与译文，翻译选中文字、悬停段落和 YouTube 双语字幕。

<p align="center">
  <a href="https://chromewebstore.google.com/detail/nbpgdegeoknojoepckgojkomigbjacge">Chrome 商店</a> ·
  <a href="https://microsoftedge.microsoft.com/addons/detail/ffilimokbadgomhmjipmgkkliamejndh">Edge 商店</a> ·
  <a href="https://guivyn.github.io/lingoflow/demo/">交互 Demo</a> ·
  <a href="https://guivyn.github.io/lingoflow/">官网</a> ·
  <a href="https://github.com/Guivyn/lingoflow">GitHub</a>
</p>

## 为什么选择 LingoFlow

| 维度 | LingoFlow 的做法 |
| --- | --- |
| **开源无绑定** | GPL-3.0 完全开源，无账号体系、无订阅墙、无自建中转与遥测；配置、API Key 与缓存全部留在浏览器本地 |
| **零门槛与高可控兼得** | 默认内置端点开箱即试；同时支持自定义 AI Provider、流式输出、批处理聚合、上下文记忆、Prompt 与 Hook |
| **面向阅读的调度体验** | 网页翻译可见区域优先 + 流式渐进渲染；YouTube 双语字幕支持独立字幕调度与可选 AI 分句 |
| **透明可审计** | Chrome / Edge 双端使用字节完全相同的 Manifest V3 包，附带 SHA-256 校验与对应源码归档 |

## 核心能力（v2.2.0）

- **双语网页翻译**：可见内容优先，保留原文对照，支持流式翻译逐步显示译文。
- **专业术语表与场景预设**：内置技术文档、学术论文、金融财经场景 Prompt 与术语表，支持自定义术语表与按站点绑定，AI 翻译时自动注入。
- **划词与悬停翻译**：选中或悬停文字即时查译，支持词典查询与输入联想。
- **YouTube 双语字幕**：支持分句、字幕调度与样式设置；AI 分句为可选增强。[字幕实现](docs/youtube-translation.md)
- **网站规则与自动翻译**：适配动态页面监听与站点级默认行为。[自动翻译](docs/auto-translation.md) · [使用指南](https://guivyn.github.io/lingoflow/guide/)

## 界面预览

### 功能场景演示

<p align="center">
  <img src="./assets/store/product-preview.gif" width="100%" alt="LingoFlow 页面样式、划词、字幕、首次引导与服务设置界面轮播；示例译文为预制内容">
</p>

<sub>动图由真实界面截图组成，展示预制内容与产品组件，不代表实时 Provider 翻译过程。</sub>

### 浅色 / 深色主题

<p align="center">
  <img src="./assets/readme/screenshots/settings-light-dark.png" width="100%" alt="LingoFlow 设置中心浅色与深色主题对照实拍">
</p>

## 安装

| 平台 | 状态 | 直达链接 | 标识 |
| --- | --- | --- | --- |
| **Chrome Web Store** | 已发布（公开） | [安装 LingoFlow](https://chromewebstore.google.com/detail/nbpgdegeoknojoepckgojkomigbjacge) | Extension ID: `nbpgdegeoknojoepckgojkomigbjacge` |
| **Microsoft Edge Add-ons** | 已发布（v2.1.0 Live） | [安装 LingoFlow](https://microsoftedge.microsoft.com/addons/detail/ffilimokbadgomhmjipmgkkliamejndh) | Store ID: `0RDCKH0BVC4K` · CRX ID: `ffilimokbadgomhmjipmgkkliamejndh` |

<details>
  <summary>手动安装（GitHub Releases）与首次引导 / 升级说明</summary>

1. 下载 [最新版 Release](https://github.com/Guivyn/lingoflow/releases/latest) 中的 `chrome.zip` 并解压。
2. Chrome 打开 `chrome://extensions`（Edge 打开 `edge://extensions`），开启“开发者模式”并点击“加载已解压的扩展程序”。
3. 选择解压目录；打开外文网页，点击扩展图标或按 `Alt+S` 开始翻译。

首次安装会打开“快速开始”（可跳过）；默认使用 Microsoft 内置端点可直接试用。更新已有安装时覆盖原目录并重新加载即可，现有本地配置与规则会自动保留。

</details>

## 翻译引擎与快捷键

| 引擎类型 | 代表服务 | 能力支持 |
| --- | --- | --- |
| **机器翻译** | Google、Microsoft、DeepL、DeepLX | 标准请求翻译，开箱即用 |
| **AI 翻译** | DeepSeek、OpenAI、Custom | 流式输出、批处理聚合、上下文记忆、Prompt 与 Hook（[自定义 API](docs/custom-api.md)） |

| 全局快捷键 | 作用 |
| --- | --- |
| `Alt+K` | 打开扩展弹窗 |
| `Alt+S` | 切换整页翻译 |
| `Alt+C` | 切换译文样式 |

<sub>全局快捷键以 `chrome://extensions/shortcuts` 为准；页面级与划词快捷键可在设置中自定义。</sub>

## 权限与隐私

- **本地优先**：支持自定义 AI Provider、Endpoint 与 API Key；所有配置、规则、API Key 与翻译缓存仅保存在浏览器本地（`storage` / `CacheStorage`），无账号体系或遥测后端。
- **按需传输**：仅在触发翻译时将对应文本/字幕发送给当前所选服务商。请勿在截图、Issue 或日志中暴露 API Key。
- 完整权限说明与数据流见 [权限与隐私说明](docs/store/permissions-and-privacy.md) 及在线隐私政策（[Chrome](https://guivyn.github.io/lingoflow/privacy/?platform=chrome) · [Edge](https://guivyn.github.io/lingoflow/privacy/?platform=edge)）。

## 开发与更多说明

<!-- release-standard:start -->
**v2.2.0** · Node.js **22** · pnpm **11.18.0**
<!-- release-standard:end -->

<details>
  <summary>展开查看本地开发、构建与架构边界</summary>

```bash
git clone https://github.com/Guivyn/lingoflow.git
cd lingoflow
pnpm install
pnpm start        # 本地开发（Options 设置页）
pnpm test:ci      # 单次单元测试
pnpm lint         # ESLint
pnpm build        # 构建扩展至 build/chrome/
pnpm build+zip    # 生成 chrome.zip / edge.zip、SHA-256 与构建报告
pnpm build:firefox+zip # 构建并打包 Firefox MV3（build/firefox.zip）
pnpm site:build   # 构建 GitHub Pages 静态站点
```

- 工具链以 [`.nvmrc`](.nvmrc) / [`.pnpm-version`](.pnpm-version) 为准，详见 [交付规范](docs/release-standard.md) 与 [CI](https://github.com/Guivyn/lingoflow/actions/workflows/ci.yml)。
- 稳定性与能力边界：支持请求取消、并发上限、按错误类型重试与上下文感知缓存；详见 [缓存策略](docs/cache-policy.md)、[模拟服务性能基线](docs/performance/README.md)、[上游兼容范围](docs/upstream-compatibility.md) 与 [设计系统](docs/DESIGN.md)。
- 当前 **v2.1.0** 尚未包含本地 AI、音频转写、PDF/EPUB/图片翻译及服务插件运行时（后续版本按计划评估）。

</details>

## 反馈、致谢与许可

- **反馈**：[报告 Bug](https://github.com/Guivyn/lingoflow/issues/new?template=bug_report.md) · [功能建议](https://github.com/Guivyn/lingoflow/issues/new?template=feature_request.md) · [Issues](https://github.com/Guivyn/lingoflow/issues)
- **致谢**：基于 [fishjar/kiss-translator](https://github.com/fishjar/kiss-translator)，对页面扫描、规则匹配、译文渲染、YouTube 字幕管线和 UI 设计系统进行了独立改进；扩展 ZIP 附带对应源码归档（[源码提供说明](docs/gpl-source-provision.md)）。
- **许可证**：[GPL-3.0](LICENSE)
