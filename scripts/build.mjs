import { copyFile, cp, mkdir, rm } from "node:fs/promises";
import { build } from "esbuild";

await rm("dist", { recursive: true, force: true });
await mkdir("dist", { recursive: true });

const common = {
  bundle: true,
  format: "esm",
  platform: "browser",
  target: "chrome120",
  sourcemap: true
};

await Promise.all([
  build({ ...common, entryPoints: ["src/background/index.ts"], outfile: "dist/background.js" }),
  build({ ...common, entryPoints: ["src/content/index.ts"], outfile: "dist/content.js" }),
  build({ ...common, entryPoints: ["src/popup/index.ts"], outfile: "dist/popup.js" }),
  build({ ...common, entryPoints: ["src/options/index.ts"], outfile: "dist/options.js" })
]);

await cp("public", "dist", { recursive: true });
await copyFile("src/content/content.css", "dist/content.css");
await copyFile("src/popup/popup.html", "dist/popup.html");
await copyFile("src/popup/popup.css", "dist/popup.css");
await copyFile("src/options/options.html", "dist/options.html");
await copyFile("src/options/options.css", "dist/options.css");
