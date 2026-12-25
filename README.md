# LingoFlow · 灵语

中文 | [English](README.en.md)

LingoFlow 是一款开源的 Chromium 双语阅读扩展，支持网页双语对照、划词与悬停查译、YouTube 双语字幕，以及专业术语表与场景 Prompt 预设。

完全本地优先：无账号体系、无订阅墙、无遥测后端，所有配置、API Key 与翻译缓存均保存在浏览器本地。

官网与指南：https://guivyn.github.io/lingoflow/ · [交互 Demo](https://guivyn.github.io/lingoflow/demo/) · [隐私政策](docs/store/permissions-and-privacy.md)

![LingoFlow 设置中心浅色与深色主题对照](./assets/readme/screenshots/settings-light-dark.png)

## 安装

### 官方应用商店（推荐）

- **Chrome Web Store**：[安装 LingoFlow](https://chromewebstore.google.com/detail/nbpgdegeoknojoepckgojkomigbjacge)（Extension ID: `nbpgdegeoknojoepckgojkomigbjacge`）
- **Microsoft Edge Add-ons**：[安装 LingoFlow](https://microsoftedge.microsoft.com/addons/detail/ffilimokbadgomhmjipmgkkliamejndh)（Store ID: `0RDCKH0BVC4K` · CRX ID: `ffilimokbadgomhmjipmgkkliamejndh`）

### 手动安装（GitHub Releases）

下载 [最新版 Release](https://github.com/Guivyn/lingoflow/releases/latest) 中的 `chrome.zip` 并解压，在 `chrome://extensions` 或 `edge://extensions` 开启“开发者模式”后点击“加载已解压的扩展程序”即可。

## 核心能力（v2.2.0）

- **双语网页翻译**：可见内容优先，流式渐进渲染，默认内置端点开箱即试。
- **专业术语表与场景预设**：内置技术文档、学术论文、金融财经场景 Prompt 与术语表，支持自定义术语表与按站点绑定，AI 翻译时自动注入。
- **划词与悬停翻译**：选中或悬停段落即时查译，支持词典查询与输入联想。
- **YouTube 双语字幕**：独立字幕调度与分句，支持可选 AI 分句。[字幕实现](docs/youtube-translation.md)
- **多引擎与可定制**：支持 Google、Microsoft、DeepL、DeepLX 及 DeepSeek、OpenAI、Custom AI Provider（流式、批处理、上下文、Prompt 与 Hook）。[自定义 API](docs/custom-api.md)

默认全局快捷键：`Alt+K`（打开弹窗）、`Alt+S`（切换整页翻译）、`Alt+C`（切换译文样式），可在 `chrome://extensions/shortcuts` 中调整。

## 从源码运行与构建

<!-- release-standard:start -->
**v2.2.0** · Node.js **22** · pnpm **11.18.0**
<!-- release-standard:end -->

```bash
git clone https://github.com/Guivyn/lingoflow.git
cd lingoflow
pnpm install
pnpm start            # 本地开发（Options 设置页）
pnpm build            # 构建 Chrome 扩展至 build/chrome/
pnpm build+zip        # 构建并打包 chrome.zip / edge.zip 与校验文件
pnpm build:firefox+zip # 构建并打包 Firefox MV3（build/firefox.zip）
```

运行 `pnpm test:ci`、`pnpm test:sites` 与 `pnpm lint` 执行单元测试、高频站点回归测试与代码检查。工具链与交付规范见 [docs/release-standard.md](docs/release-standard.md)。

## 隐私、致谢与许可

- 权限用途与数据流向见 [权限与隐私说明](docs/store/permissions-and-privacy.md) 及在线隐私政策（[Chrome](https://guivyn.github.io/lingoflow/privacy/?platform=chrome) · [Edge](https://guivyn.github.io/lingoflow/privacy/?platform=edge)）。
- 问题反馈与讨论请前往 [GitHub Issues](https://github.com/Guivyn/lingoflow/issues)。
- 基于 [fishjar/kiss-translator](https://github.com/fishjar/kiss-translator) 独立演进，按 [GPL-3.0](LICENSE) 分发；扩展 ZIP 附带对应源码归档（[源码提供说明](docs/gpl-source-provision.md)）。
