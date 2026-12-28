import { defineConfig } from "vite";
import { sveltekit } from "@sveltejs/kit/vite";

import { aliases } from "./vite.aliases.js";
import { config } from "./sveltekit.config.js";

export default defineConfig({
    resolve: { alias: aliases },
    plugins: [sveltekit(config)],

    build: {
        // the page ships as one file, so every asset is written into it
        assetsInlineLimit: Infinity,

        // Vite's own, Lightning CSS, moves font-variant-numeric ahead of the
        // font that resets it
        cssMinify: "esbuild",
    },
});
