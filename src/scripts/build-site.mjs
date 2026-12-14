import { cp, copyFile, mkdir, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));
const siteDir = path.join(root, "site");
const mediaDir = path.join(siteDir, "media");
const screenshotSource = path.join(root, "assets", "store", "screenshots");
const screenshotTarget = path.join(mediaDir, "store");
const expectedScreenshots = [
  "01-web-bilingual.png",
  "02-selection.png",
  "03-subtitles.png",
  "04-onboarding.png",
  "05-provider.png",
];

await mkdir(screenshotTarget, { recursive: true });
await copyFile(
  path.join(root, "src", "ui", "theme", "variables.css"),
  path.join(mediaDir, "tokens.css")
);
await copyFile(
  path.join(root, "public", "images", "logo128.png"),
  path.join(mediaDir, "logo128.png")
);

const availableScreenshots = new Set(
  (await readdir(screenshotSource)).filter((name) => name.endsWith(".png"))
);
const missingScreenshots = expectedScreenshots.filter(
  (name) => !availableScreenshots.has(name)
);
if (missingScreenshots.length) {
  throw new Error(`Missing product screenshots: ${missingScreenshots.join(", ")}`);
}
for (const name of expectedScreenshots) {
  await copyFile(path.join(screenshotSource, name), path.join(screenshotTarget, name));
}

const outputDir = path.join(root, "build", "site");
await mkdir(path.dirname(outputDir), { recursive: true });
await cp(siteDir, outputDir, { recursive: true, force: true });
console.log(`Static site built at ${outputDir}`);
