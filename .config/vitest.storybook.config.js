import { join } from "node:path";
import { availableParallelism } from "node:os";
import { defineConfig } from "vitest/config";
import { sveltekit } from "@sveltejs/kit/vite";
import { playwright } from "@vitest/browser-playwright";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";

import { testAliases } from "./vite.aliases.js";
import { testScreens, extraTestScreens } from "./storybook/viewport.js";

// the tag Storybook gives every story
const everyStoryTag = "test";

const devices = Object.keys(testScreens);
const extraScreens = Object.keys(extraTestScreens);
const screenCount = devices.length + extraScreens.length;

// every screen runs its own WebKit at the same time, so they share the cores
const filesPerScreen = Math.max(
    1,
    Math.floor(availableParallelism() / screenCount),
);

// screens sharing one cache can delete it while another reads it,
// and the run hangs
const cachePerScreen = (screen) => ({
    name: "cache-per-screen",
    config: ({ cacheDir }) => ({ cacheDir: join(cacheDir, screen) }),
});

const createTestProject = (screen, { tag }) => ({
    extends: true,
    plugins: [
        storybookTest({
            // a story can also name its screens, such as ["!test", "iPhone"]
            tags: { include: [tag, screen] },
            configDir: ".config/storybook",
            initialGlobals: { viewport: { value: screen } },
        }),
        cachePerScreen(screen),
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
    resolve: { alias: testAliases },
    plugins: [sveltekit()],

    optimizeDeps: {
        // a story file exports snippets from its template, which the scan
        // (it reads only the script blocks) takes for missing declarations
        entries: ["!../src/**/*.stories.svelte"],

        include: [
            "zod",
            "js-yaml",
            "@storybook/addon-links",
            "storybook/internal/core-events",
        ],

        // Vite's prebuilt copy is missing INITIAL_VIEWPORTS
        exclude: ["storybook/viewport"],
    },

    test: {
        projects: [
            ...devices.map((screen) =>
                createTestProject(screen, { tag: everyStoryTag }),
            ),
            ...extraScreens.map((screen) =>
                createTestProject(screen, { tag: "testedOnExtraScreens" }),
            ),
        ],
    },
});
