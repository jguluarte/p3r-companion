import adapter from "@sveltejs/adapter-static";
import { execSync } from "node:child_process";

import { aliases } from "./vite.aliases.js";

export const config = {
    adapter: adapter({ pages: aliases["@dist"] }),
    router: { type: "hash" },
    output: { bundleStrategy: "inline" },
    version: {
        name: execSync("git rev-parse HEAD").toString().trim(),
        pollInterval: 0,
    },
};
