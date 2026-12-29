import { defineConfig } from "vite";
import adapter from "@sveltejs/adapter-static";
import { sveltekit } from "@sveltejs/kit/vite";

import viteConfig from "./vite.config.js";
import { testAliases } from "./vite.aliases.js";
import { config as pageConfig } from "./sveltekit.config.js";

const config = {
    ...pageConfig,
    adapter: adapter({ pages: testAliases["@dist"] }),
};

export default defineConfig({
    ...viteConfig,
    resolve: { alias: testAliases },
    plugins: [sveltekit(config)],
});
