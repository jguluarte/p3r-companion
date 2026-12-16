import { defineConfig } from "vitest/config";

import { aliases } from "./vite.aliases.js";

export default defineConfig({
  resolve: { alias: aliases },

  test: {
    include: ["src/**/test/*.test.js"],
  },
});
