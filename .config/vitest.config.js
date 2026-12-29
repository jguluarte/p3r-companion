import { defineConfig } from "vitest/config";
import { sveltekit } from "@sveltejs/kit/vite";

import { testAliases } from "./vite.aliases.js";
import { config } from "./sveltekit.config.js";

export default defineConfig({
    resolve: { alias: testAliases, conditions: ["browser"] },
    plugins: [sveltekit(config)],

    test: {
        environment: "happy-dom",
        include: ["src/**/test/*.test.js", ".config/storybook/test/*.test.js"],
        setupFiles: ["src/js/test/setup.js"],
    },
});
