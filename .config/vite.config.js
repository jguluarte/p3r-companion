import { defineConfig } from "vite";
import { sveltekit } from "@sveltejs/kit/vite";

import { aliases } from "./vite.aliases.js";

export default defineConfig({
    resolve: { alias: aliases },
    plugins: [sveltekit()],
});
