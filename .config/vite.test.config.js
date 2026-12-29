import { defineConfig } from "vite";
import adapter from "@sveltejs/adapter-static";
import { sveltekit } from "@sveltejs/kit/vite";

import svelteConfig from "../svelte.config.js";
import viteConfig from "./vite.config.js";
import { testAliases } from "./vite.aliases.js";

const config = {
    ...svelteConfig.kit,
    adapter: adapter({ pages: testAliases["@dist"] }),
};

export default defineConfig({
    ...viteConfig,
    resolve: { alias: testAliases },
    plugins: [sveltekit(config)],
});
