import "../../src/css/page.scss";
import "./preview.scss";

import { init } from "../../src/hooks.client.js";
import { Game } from "../../src/js/core/game.svelte.js";

init();

const screen = (name, width, height) => ({
    name,
    styles: { width: `${width}px`, height: `${height}px` },
});

export default {
    parameters: {
        layout: "fullscreen",

        sveltekit_experimental: {
            state: { page: { data: { game: Game.new() } } },
        },

        viewport: {
            options: {
                iPhone: screen("iPhone", 390, 844),
                iPadPortrait: screen("iPad portrait", 834, 1194),
                iPadLandscape: screen("iPad landscape", 1194, 834),
                iPhoneLandscape: screen("iPhone landscape", 844, 390),
                computer: screen("Computer", 1440, 900),
            },
        },
    },
};
