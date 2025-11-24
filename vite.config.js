import { defineConfig } from "vite";
import process from "process";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import fsPromises from "fs/promises";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const blocksRoot = path.resolve(__dirname, "src");
const outDir = path.resolve(__dirname, "build");
const ignoredSourceFiles = new Set(["App.jsx", "index.jsx", "view.jsx", "App.tsx", "index.tsx", "view.tsx"]);
const wpExternalMap = {
  "@wordpress/block-editor": "wp.blockEditor",
  "@wordpress/blocks": "wp.blocks",
};

const blockEntries = fs
  .readdirSync(blocksRoot, { withFileTypes: true })
  .filter((dirent) => dirent.isDirectory())
  .reduce((entries, dirent) => {
    const entryFile = path.resolve(blocksRoot, dirent.name, "index.jsx");

    if (fs.existsSync(entryFile)) {
      entries[dirent.name] = entryFile;
    }

    return entries;
  }, {});

const blockAssetCopyPlugin = () => ({
  name: "td-tools-block-assets",
  apply: "build",
  async writeBundle() {
    await Promise.all(
      Object.keys(blockEntries).map(async (blockName) => {
        const blockSrcDir = path.resolve(blocksRoot, blockName);
        const blockOutDir = path.resolve(outDir, blockName);

        await fsPromises.mkdir(blockOutDir, { recursive: true });

        const dirEntries = await fsPromises.readdir(blockSrcDir, {
          withFileTypes: true,
        });

        await Promise.all(
          dirEntries.map(async (entry) => {
            if (!entry.isFile() || ignoredSourceFiles.has(entry.name)) {
              return;
            }

            const srcFile = path.resolve(blockSrcDir, entry.name);
            const destFile = path.resolve(blockOutDir, entry.name);

            await fsPromises.copyFile(srcFile, destFile);
          })
        );
      })
    );
  },
});

// https://vite.dev/config/
/** @type {import('vite').UserConfig} */
export default defineConfig({
  plugins: [react(), tailwindcss(), blockAssetCopyPlugin()],
  base: "",
  build: {
    outDir,
    emptyOutDir: true,
    rollupOptions: {
      input: blockEntries,
      external: Object.keys(wpExternalMap),
      output: {
        entryFileNames: ({ name }) => `${name}/block.js`,
        globals: wpExternalMap,
        assetFileNames: (assetInfo) => {
          if (assetInfo.name?.endsWith(".css")) {
            const blockName = path.basename(assetInfo.name, path.extname(assetInfo.name));
            return `${blockName}/block.css`;
          }
          return "assets/[name][extname]";
        },
      },
    },
    sourcemap: true,
    cssMinify: process.env.NODE_ENV === "production",
    minify: process.env.NODE_ENV === "production",
  },
});
