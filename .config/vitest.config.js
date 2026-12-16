import { defineConfig } from "vitest/config";
import { svelte } from "@sveltejs/vite-plugin-svelte";

import { aliases } from "./vite.aliases.js";

export default defineConfig({
  resolve: { alias: aliases },
  plugins: [svelte()],

  test: {
    include: ["src/**/test/*.test.js"],
  },
});
