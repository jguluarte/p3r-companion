import { defineConfig } from "vite";
import { sveltekit } from "@sveltejs/kit/vite";

import { aliases } from "./vite.aliases.js";
import { kit } from "./sveltekit.config.js";

export default defineConfig({
    resolve: { alias: aliases },
    plugins: [sveltekit(kit)],

    // the page ships as one file, so every asset is written into it
    build: { assetsInlineLimit: Infinity },
});
