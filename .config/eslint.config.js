import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import svelte from "eslint-plugin-svelte";
import globals from "globals";

import { aliases } from "./vite.aliases.js";

const aliasNames = Object.keys(aliases).join(", ");

const twoFoldersUp = {
    regex: "^\\.\\./\\.\\./",
    message: `Import two or more folders up through an alias: ${aliasNames}`,
};

const gameDataMaps = [
    "src/js/arcana/arcana.svelte.js",
    "src/js/persona/persona.svelte.js",
    "src/js/skill/skill.svelte.js",
];

export default defineConfig([
    js.configs.recommended,
    svelte.configs.recommended,

    {
        languageOptions: { globals: globals.browser },
    },
    {
        files: [".config/**"],
        languageOptions: { globals: globals.node },
    },

    {
        rules: {
            "no-restricted-imports": ["error", { patterns: [twoFoldersUp] }],
            "no-unused-vars": ["error", { ignoreRestSiblings: true }],
            "svelte/no-raw-special-elements": "off",
        },
    },
    {
        files: gameDataMaps,
        rules: { "svelte/prefer-svelte-reactivity": "off" },
    },
    {
        files: ["src/components/schedule/activities/Tags.svelte"],
        rules: { "svelte/no-useless-mustaches": "off" },
    },
]);
