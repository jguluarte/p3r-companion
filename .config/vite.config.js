import { defineConfig } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { viteSingleFile } from "vite-plugin-singlefile";

import { aliases } from "./vite.aliases.js";

export default defineConfig({
  root: "src",
  resolve: { alias: aliases },

  build: {
    outDir: aliases["@dist"],
    emptyOutDir: true,
  },

  plugins: [svelte(), viteSingleFile()],
});
