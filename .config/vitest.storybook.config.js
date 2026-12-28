import { availableParallelism } from "node:os";
import { defineConfig } from "vitest/config";
import { sveltekit } from "@sveltejs/kit/vite";
import { playwright } from "@vitest/browser-playwright";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";

import { aliases } from "./vite.aliases.js";
import { testScreens, betweenDevices } from "./storybook/viewport.js";

const screens = Object.keys({ ...testScreens, ...betweenDevices });

const tagsOn = (screen) => {
    if (screen in betweenDevices) return { include: ["betweenDevices"] };
};

// every screen runs its own WebKit at the same time, so they share the cores
const filesPerScreen = Math.max(
    1,
    Math.floor(availableParallelism() / screens.length),
);

const storiesOn = (screen) => ({
    extends: true,
    plugins: [
        storybookTest({
            tags: tagsOn(screen),
            configDir: ".config/storybook",
            initialGlobals: { viewport: { value: screen } },
        }),
    ],

    test: {
        name: screen,
        isolate: false,
        maxWorkers: filesPerScreen,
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
        // a story file exports snippets from its template, which the scan
        // (it reads only the script blocks) takes for missing declarations
        entries: ["!**/*.stories.svelte"],

        include: [
            "zod",
            "js-yaml",
            "@storybook/addon-links",
            "storybook/internal/core-events",
        ],
    },

    test: { projects: screens.map(storiesOn) },
});
