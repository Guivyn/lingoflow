# LingoFlow · 灵语

中文 | [English](README.en.md)

<p align="center">
  <img src="./assets/readme/hero.svg" width="100%" alt="LingoFlow 灵语：保留原文，随时对照译文。网页、划词与 YouTube 字幕。">
</p>

LingoFlow 是一款开源的 Chromium 双语阅读扩展。

在网页中直接对照原文与译文，同时支持划词与悬停查译、YouTube 双语字幕，以及专业术语表与场景 Prompt 预设。

无账号体系、无订阅墙、无自建遥测后端——所有配置、API Key 与翻译缓存均保存在浏览器本地。

<br />

- 官网与指南：https://guivyn.github.io/lingoflow/
- 交互 Demo：https://guivyn.github.io/lingoflow/demo/
- 隐私说明：[docs/store/permissions-and-privacy.md](docs/store/permissions-and-privacy.md)

---

## 安装

### 官方应用商店（推荐）

- **Chrome Web Store**：[安装 LingoFlow](https://chromewebstore.google.com/detail/nbpgdegeoknojoepckgojkomigbjacge)（Extension ID: `nbpgdegeoknojoepckgojkomigbjacge`）

- **Microsoft Edge Add-ons**：[安装 LingoFlow](https://microsoftedge.microsoft.com/addons/detail/ffilimokbadgomhmjipmgkkliamejndh)（Store ID: `0RDCKH0BVC4K` · CRX ID: `ffilimokbadgomhmjipmgkkliamejndh`）

### 手动安装（GitHub Releases）

1. 下载 [最新版 Release](https://github.com/Guivyn/lingoflow/releases/latest) 中的 `chrome.zip` 并解压。
2. 在 `chrome://extensions` 或 `edge://extensions` 开启“开发者模式”，点击“加载已解压的扩展程序”。
3. 选择解压目录；打开外文网页后点击扩展图标，或按 `Alt+S` 开始翻译。

默认内置 Microsoft 端点，安装后可直接试用；如需更高翻译质量，可在设置页配置 DeepSeek、OpenAI 或任意自定义 AI 接口。

---

## 界面预览

### 使用场景

![LingoFlow 页面样式、划词、字幕与设置界面轮播；示例译文为预制内容](./assets/store/product-preview.gif)

<sub>动图由真实界面截图组成，示例译文为预制内容，不代表实时 Provider 翻译过程。</sub>

<br />

### 浅色与深色主题

![LingoFlow 设置中心浅色与深色主题对照](./assets/readme/screenshots/settings-light-dark.png)

---

## 核心能力（v2.2.0）

- **双语网页翻译**：可见内容优先，流式接口逐步呈现译文，保留原文对照。

- **专业术语表与场景预设**：内置技术文档、学术论文、金融财经场景 Prompt 与术语表；支持自定义术语表，并可在网站规则中按站点单独绑定，AI 翻译时自动注入。

- **划词与悬停翻译**：选中或悬停段落即时查译，支持词典查询与输入联想。

- **YouTube 双语字幕**：独立字幕调度与分句，支持自定义样式与可选 AI 分句。详见 [字幕实现](docs/youtube-translation.md)。

- **多引擎与可定制**：支持 Google、Microsoft、DeepL、DeepLX 机器翻译，以及 DeepSeek、OpenAI、Custom AI Provider（流式输出、批处理聚合、上下文记忆、Prompt 与 Hook）。详见 [自定义 API](docs/custom-api.md)。

<br />

默认全局快捷键：`Alt+K`（打开弹窗）、`Alt+S`（切换整页翻译）、`Alt+C`（切换译文样式），可在 `chrome://extensions/shortcuts` 中修改。

---

## 从源码运行与构建

<!-- release-standard:start -->
**v2.2.0** · Node.js **22** · pnpm **11.18.0**
<!-- release-standard:end -->

```bash
git clone https://github.com/Guivyn/lingoflow.git
cd lingoflow
pnpm install
pnpm start             # 本地开发（Options 设置页）
pnpm build             # 构建 Chrome 扩展至 build/chrome/
pnpm build+zip         # 构建并打包 chrome.zip / edge.zip 与校验文件
pnpm build:firefox+zip # 构建并打包 Firefox MV3（build/firefox.zip）
```

运行 `pnpm test:ci`、`pnpm test:sites` 与 `pnpm lint` 执行单元测试、高频站点回归测试与代码检查。工具链与交付规范见 [docs/release-standard.md](docs/release-standard.md)。

---

## 隐私、致谢与许可

- **权限与隐私**：仅在触发翻译时将对应文本/字幕发送给当前所选服务商，详见 [权限与隐私说明](docs/store/permissions-and-privacy.md) 及在线隐私政策（[Chrome](https://guivyn.github.io/lingoflow/privacy/?platform=chrome) · [Edge](https://guivyn.github.io/lingoflow/privacy/?platform=edge)）。

- **反馈与贡献**：欢迎通过 [GitHub Issues](https://github.com/Guivyn/lingoflow/issues) 报告 Bug 或提出功能建议。

- **致谢与许可**：基于 [fishjar/kiss-translator](https://github.com/fishjar/kiss-translator) 独立演进，按 [GPL-3.0](LICENSE) 开源分发；扩展 ZIP 附带对应源码归档（[源码提供说明](docs/gpl-source-provision.md)）。
