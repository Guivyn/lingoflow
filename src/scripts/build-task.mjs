#!/usr/bin/env zx
import { argv, quote, $ } from "zx";
import { pkg, syncStandard } from "./release-standard.mjs";
import { syncDesignTokens } from "./design-tokens.mjs";
import { packageSource } from "./package-source.mjs";

// 在 Windows 上使用 cmd.exe，避免 zx 默认使用 WSL bash 导致 node not found
if (process.platform === "win32") {
  $.shell = "cmd.exe";
  $.prefix = "";
  $.quote = quote;
}

// 用法: zx src/scripts/build-task.mjs --target=chrome|firefox
const target = argv.target;

if (target !== "chrome" && target !== "firefox") {
  console.error(
    chalk.red(
      "Error: unsupported target. Use --target=chrome or --target=firefox"
    )
  );
  process.exit(1);
}

const buildRoot = "build";
const targetDir = path.join(buildRoot, target);

// 辅助：获取构建目录下的文件路径
const inDest = (file) => path.join(targetDir, file);

console.log(chalk.blue(`\nStarting ${target} build...`));

try {
  await syncStandard(true);
  await syncDesignTokens(true);
  process.env.REACT_APP_VERSION = pkg.version;
  // 1. 清空当前目标的构建目录
  await fs.remove(targetDir);

  // 2. 标准 React 构建流程
  process.env.BUILD_PATH = `./${targetDir}`;
  process.env.REACT_APP_CLIENT = target;
  process.env.FORCE_COLOR = "1";
  process.env.NODE_OPTIONS = [
    process.env.NODE_OPTIONS,
    "--disable-warning=DEP0176",
  ]
    .filter(Boolean)
    .join(" ");

  console.log(chalk.gray(`Running rsbuild build...`));
  await $`npx rsbuild build`;

  // 3. 后处理：扩展包不需要独立 content / index 页面
  await fs.remove(inDest("content.html"));
  await fs.remove(inDest("index.html"));

  // Firefox MV3 manifest 适配（AMO 规范）
  if (target === "firefox") {
    const manifestPath = inDest("manifest.json");
    const manifest = await fs.readJson(manifestPath);
    manifest.background = {
      scripts: ["background.js"],
      type: "module",
    };
    manifest.permissions = (manifest.permissions || []).filter(
      (perm) => perm !== "tts"
    );
    if (Array.isArray(manifest.content_scripts)) {
      manifest.content_scripts = manifest.content_scripts.map((item) => {
        const next = { ...item };
        delete next.match_origin_as_fallback;
        return next;
      });
    }
    manifest.browser_specific_settings = {
      gecko: {
        id: "lingoflow@guivyn.github.io",
        strict_min_version: "109.0",
      },
    };
    await fs.writeJson(manifestPath, manifest, { spaces: 2 });
  }

  await packageSource({ targetDir });

  console.log(chalk.green(`${target} build completed successfully!`));
} catch (err) {
  console.error(chalk.red(`\n❌ Build failed for ${target}:`));
  console.error(err);
  process.exit(1);
}
