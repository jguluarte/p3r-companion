import adapter from "@sveltejs/adapter-static";

import { aliases } from "./.config/vite.aliases.js";

export default {
    kit: {
        adapter: adapter({ pages: aliases["@dist"] }),
        router: { type: "hash" },
        output: { bundleStrategy: "inline" },
    },
};
