import { defineConfig } from "vitest/config";
import { sveltekit } from "@sveltejs/kit/vite";
import { playwright } from "@vitest/browser-playwright";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";

import { aliases } from "./vite.aliases.js";
import {
    iPhone,
    computer,
    smallPhone,
    iPadPortrait,
} from "./storybook/viewport.js";

const screens = { smallPhone, iPhone, iPadPortrait, computer };

const storiesOn = (screen) => ({
    extends: true,
    plugins: [
        storybookTest({
            configDir: ".config/storybook",
            initialGlobals: { viewport: { value: screen } },
        }),
    ],

    test: {
        name: screen,
        browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: "webkit" }],
        },
    },
});

export default defineConfig({
    resolve: { alias: aliases },
    plugins: [sveltekit()],

    optimizeDeps: {
        include: [
            "zod",
            "js-yaml",
            "@storybook/addon-links",
            "storybook/internal/core-events",
        ],
    },

    test: { projects: Object.keys(screens).map(storiesOn) },
});
