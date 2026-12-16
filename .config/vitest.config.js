import { defineConfig } from "vitest/config";
import { svelte } from "@sveltejs/vite-plugin-svelte";

import { aliases } from "./vite.aliases.js";

export default defineConfig({
  resolve: { alias: aliases, conditions: ["browser"] },
  plugins: [svelte()],

  test: {
    environment: "happy-dom",
    include: ["src/**/test/*.test.js"],
  },
});
