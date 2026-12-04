import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  plugins: [{
    name: "pocket-offline-shell",
    apply: "build",
    generateBundle(_options, output) {
      const publicDir = new URL("./public/", import.meta.url);
      const publicPath = fileURLToPath(publicDir);
      const publicFiles = readdirSync(publicDir, { recursive: true, withFileTypes: true })
        .filter(entry => entry.isFile() && !entry.name.startsWith("."))
        .map(entry => relative(publicPath, join(entry.parentPath, entry.name)).split(sep).join("/"))
        .sort();
      const files = Object.keys(output).filter(file => file !== "index.html");
      const template = readFileSync(new URL("./src/service-worker.js", import.meta.url), "utf8");
      const revision = createHash("sha256").update(template).update(files.join("\n"));
      revision.update(readFileSync(new URL("./index.html", import.meta.url)));
      for (const file of publicFiles) revision.update(file).update(readFileSync(new URL(file, publicDir)));
      this.emitFile({
        type: "asset",
        fileName: "sw.js",
        source: template.replace("__POCKET_VERSION__", revision.digest("hex").slice(0, 16))
          .replace("__POCKET_SHELL__", JSON.stringify(["./", ...[...files, ...publicFiles].map(file => "./" + file)])),
      });
    },
  }],
});
