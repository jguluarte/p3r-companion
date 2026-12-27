import { useEffect, useGlobals } from "storybook/preview-api";

const screen = (name, width, height) => ({
    name,
    styles: { width: `${width}px`, height: `${height}px` },
});

export const iPhone = screen("iPhone", 390, 844);
export const smallPhone = screen("Small phone", 320, 568);
export const iPadPortrait = screen("iPad portrait", 834, 1194);
export const iPadLandscape = screen("iPad landscape", 1194, 834);
export const iPhoneLandscape = screen("iPhone landscape", 844, 390);
export const computer = screen("Computer", 1440, 900);

export const all = {
    iPhone,
    smallPhone,
    iPadPortrait,
    iPhoneLandscape,
    iPadLandscape,
    computer,
};

export const defaultView = (parameters) => ({
    parameters: { viewport: { options: all }, ...parameters },
});

// Opened with no screen chosen, after Reset, or on a screen its group doesn't
// offer, a story moves to the first screen its group offers
export function onOfferedScreen(story, { parameters }) {
    const [globals, updateGlobals] = useGlobals();

    const offered = Object.keys(parameters.viewport.options);
    const chosen = globals.viewport?.value;

    useEffect(() => {
        if (offered.includes(chosen)) return;

        updateGlobals({ viewport: { value: offered[0], isRotated: false } });
    }, [chosen]);

    return story();
}

// Opened, a story clears the chosen screen, as Reset does, and fills the canvas
export function defaultViewport(story) {
    const [, updateGlobals] = useGlobals();

    useEffect(() => {
        updateGlobals({ viewport: { value: undefined, isRotated: false } });
    }, []);

    return story();
}
