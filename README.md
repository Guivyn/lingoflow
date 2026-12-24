# LingoFlow · 灵语

[中文](README.md) · [English](README.en.md)

<p align="center">
  <img src="./assets/readme/hero.svg" width="100%" alt="LingoFlow 灵语：保留原文，随时对照译文。网页、划词与 YouTube 字幕。">
</p>

<p align="center">
  <a href="https://chromewebstore.google.com/detail/nbpgdegeoknojoepckgojkomigbjacge"><img src="https://img.shields.io/badge/Chrome%20Web%20Store-v2.1.0-4285F4?style=flat-square&logo=googlechrome&logoColor=white" alt="Chrome Web Store"></a>
  <a href="https://microsoftedge.microsoft.com/addons/detail/ffilimokbadgomhmjipmgkkliamejndh"><img src="https://img.shields.io/badge/Edge%20Add--ons-v2.1.0-0078D7?style=flat-square&logo=microsoftedge&logoColor=white" alt="Microsoft Edge Add-ons"></a>
  <a href="https://github.com/Guivyn/lingoflow/releases/latest"><img src="https://img.shields.io/badge/GitHub%20Releases-v2.1.0-181717?style=flat-square&logo=github&logoColor=white" alt="GitHub Releases"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-GPL--3.0-blue?style=flat-square" alt="GPL-3.0"></a>
</p>

**一款开源的 Chromium 双语阅读扩展。** 在网页中直接对照原文与译文，也支持选中文字、悬停段落和 YouTube 双语字幕。

[Chrome 商店安装](https://chromewebstore.google.com/detail/nbpgdegeoknojoepckgojkomigbjacge) · [Edge 商店安装](https://microsoftedge.microsoft.com/addons/detail/ffilimokbadgomhmjipmgkkliamejndh) · [GitHub Releases](https://github.com/Guivyn/lingoflow/releases/latest) · [源代码](https://github.com/Guivyn/lingoflow) · [产品官网](https://guivyn.github.io/lingoflow/) · [交互 Demo](https://guivyn.github.io/lingoflow/demo/) · [使用指南](https://guivyn.github.io/lingoflow/guide/) · [隐私政策](https://guivyn.github.io/lingoflow/privacy/?platform=chrome) · [反馈问题](https://github.com/Guivyn/lingoflow/issues)

## 按你的阅读习惯设置

选择语言与翻译服务，切换双语或仅译文。更多参数收进高级设置，需要时再展开。

<p align="center">
  <img src="./assets/readme/screenshots/settings-light.png" width="100%" alt="LingoFlow 设置中心实拍：语言、翻译服务、显示方式与悬浮按钮设置。">
</p>

<details>
  <summary>查看深色主题</summary>

  <p align="center">
    <img src="./assets/readme/screenshots/settings-dark.png" width="100%" alt="LingoFlow 深色设置中心实拍。">
  </p>
</details>

## 界面一览

![LingoFlow 页面样式、划词、字幕、首次引导与服务设置界面轮播；示例译文为预制内容](assets/store/product-preview.gif)

动图由真实界面截图组成，展示预制内容与产品组件，不代表实时 Provider 翻译过程。

## 从一页外文开始（v2.1.0 核心能力）

- **双语网页翻译**：可见内容优先，保留原文对照，支持流式翻译逐步显示译文。
- **划词与悬停翻译**：选中或悬停文字，在当前页面查看翻译，也支持词典查询与输入联想。
- **YouTube 双语字幕**：支持分句、字幕调度与样式设置；AI 分句为可选增强。[字幕实现](docs/youtube-translation.md)
- **设好默认行为**：网站规则、动态页面监听与可选的自动翻译，适配不同站点。[自动翻译说明](docs/auto-translation.md)

## 安装，开始阅读

### 官方应用商店（推荐）

| 平台 | 状态 | 直达链接 | 标识 |
| --- | --- | --- | --- |
| **Chrome Web Store** | 已发布（公开） | [安装 LingoFlow](https://chromewebstore.google.com/detail/nbpgdegeoknojoepckgojkomigbjacge) | Extension ID: `nbpgdegeoknojoepckgojkomigbjacge` |
| **Microsoft Edge Add-ons** | 已发布（v2.1.0 Live） | [安装 LingoFlow](https://microsoftedge.microsoft.com/addons/detail/ffilimokbadgomhmjipmgkkliamejndh) | Store ID: `0RDCKH0BVC4K` · CRX ID: `ffilimokbadgomhmjipmgkkliamejndh` |

### 手动安装（GitHub Releases 备选）

1. 下载 [最新版 Release](https://github.com/Guivyn/lingoflow/releases/latest) 中的 <code>chrome.zip</code> 并解压。
2. Chrome 打开 <code>chrome://extensions</code>，Edge 打开 <code>edge://extensions</code>，启用“开发者模式”并点击“加载已解压的扩展程序”。
3. 选择解压目录。打开外文网页，点击扩展图标，或按 <code>Alt+S</code> 开始翻译。

首次安装会打开“快速开始”，用于设置原文和目标语言。AI 服务配置可以跳过；只有点击“读取模型”“测试连接”或试译示例时才会发出请求。完成或跳过引导后即可正常使用，之后可在设置页侧栏重新打开“快速开始”。已有安装升级时不会被强制带入引导。

默认配置使用 Microsoft 内置端点，可先直接试用；其他服务可能需要 API Key 或 Endpoint。更新已有安装时，将文件覆盖到原扩展目录，再重新加载原扩展条目。

## 稳定性与兼容范围

请求支持后台取消、并发上限和按错误类型重试。缓存区分有效配置与完整上下文，读取时执行有效期和条目数量限制。通用设置、网站规则和悬浮按钮使用统一的保存失败反馈。

详细说明见 [缓存策略](docs/cache-policy.md)、[模拟服务性能基线](docs/performance/README.md) 与 [上游兼容范围](docs/upstream-compatibility.md)。性能数据来自模拟服务，不代表真实接口提速。当前 **v2.1.0** 尚未包含本地 AI、音频转写、PDF/EPUB/图片翻译及服务插件运行时；后续版本（v2.2+）将按计划逐步评估，不代表已上线功能。

当前版本改进见 [Release 说明](https://github.com/Guivyn/lingoflow/releases/latest)。大版本升级沿用现有存储命名空间，保留已有本地配置和规则。

## 翻译引擎与配置

- **机器翻译**：Google、Microsoft、DeepL、DeepLX。
- **AI 翻译**：DeepSeek、OpenAI、Custom，可按接口能力使用流式输出、批处理聚合、上下文记忆、Prompt 和 Hook。

自定义翻译接口的接入与 Hook 说明见 [自定义 API](docs/custom-api.md)。界面设计规范见 [设计系统](docs/DESIGN.md)。

## 快捷键

| Chromium 浏览器全局快捷键 | 作用 |
| --- | --- |
| `Alt+K` | 打开扩展弹窗 |
| `Alt+S` | 切换整页翻译 |
| `Alt+C` | 切换译文样式 |

全局快捷键以 `chrome://extensions/shortcuts` 中显示的绑定为准；页面级快捷键和划词快捷键可以在扩展设置中自定义。

## 权限与数据

- 扩展需要 `<all_urls>` 权限，才能读取并在任意网页中插入双语译文；`storage`、`scripting` 和右键菜单权限分别用于配置保存、页面注入和上下文操作。
- `tts` 用于用户触发的朗读；`declarativeNetRequest` 与 `declarativeNetRequestWithHostAccess` 用于用户配置的网站兼容规则。完整用途见[权限说明](docs/store/permissions-and-privacy.md)。
- **自定义 AI Provider 与本地存储**：支持配置自定义 AI Provider、API Endpoint 与 API Key。所有配置、网站规则、API Key 与翻译缓存均保存在浏览器本地存储（`storage` / `CacheStorage`）中，不含 LingoFlow 账号体系或遥测后端。
- 翻译文本、选中文本、字幕及可选上下文仅在触发相应功能时发送给当前所配置的服务。服务商各自控制数据保留。
- 详见仓库内 [权限与隐私说明](docs/store/permissions-and-privacy.md) 以及在线隐私政策（[Chrome](https://guivyn.github.io/lingoflow/privacy/?platform=chrome) · [Edge](https://guivyn.github.io/lingoflow/privacy/?platform=edge)）。请勿把 API Key 放进截图、Issue 或日志中。

## 开发

<!-- release-standard:start -->
**v2.1.0** · Node.js **22** · pnpm **11.18.0**
<!-- release-standard:end -->

工具链以 [`.nvmrc`](.nvmrc) 和 [`.pnpm-version`](.pnpm-version) 为准，上方版本区块按发布规范自动生成。参见 [交付规范](docs/release-standard.md)。

```bash
git clone https://github.com/Guivyn/lingoflow.git
cd lingoflow
pnpm install
pnpm start       # 本地开发，入口为 Options 设置页
pnpm test        # 单元测试
pnpm test:ci     # 单次、非交互测试
pnpm lint        # ESLint
pnpm build       # 构建 Chrome 扩展，产物输出到 build/chrome/
pnpm site:build  # 构建 GitHub Pages 静态站点到 build/site/
pnpm site:preview # 本地预览静态站点
```

构建后在 Chrome 中加载 `build/chrome/`。运行 `pnpm build+zip` 生成 `build/chrome.zip`、字节完全相同的 `build/edge.zip`、两个 SHA-256 校验文件与构建报告。[CI](https://github.com/Guivyn/lingoflow/actions/workflows/ci.yml) 执行检查并保留构建产物。

Edge 使用相同的 Manifest V3 包。商店描述、权限理由、截图和提交流程见 [`docs/store/`](docs/store/)。GitHub Pages 由仓库所有者手动运行 Actions 工作流发布；在线 Demo 使用预先准备的译文，不调用模型或扩展 API。

## 反馈与贡献

- [报告 Bug](https://github.com/Guivyn/lingoflow/issues/new?template=bug_report.md)
- [提出功能建议](https://github.com/Guivyn/lingoflow/issues/new?template=feature_request.md)
- 其他讨论可以前往 [Issues](https://github.com/Guivyn/lingoflow/issues)。

## 致谢

LingoFlow 基于 [fishjar/kiss-translator](https://github.com/fishjar/kiss-translator)，按 GPL-3.0-only 分发。页面扫描、规则匹配、译文渲染、YouTube 字幕管线和 UI 设计系统经过独立改进；扩展 ZIP 同时提供对应源码归档。详见[源码提供说明](docs/gpl-source-provision.md)。

## 许可证

[GPL-3.0](LICENSE)
