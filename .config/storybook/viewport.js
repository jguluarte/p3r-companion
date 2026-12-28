import { useRef, useGlobals } from "storybook/preview-api";

const screen = (name, width, height) => ({
    name,
    styles: { width: `${width}px`, height: `${height}px` },
});

export const iPhone = screen("iPhone", 390, 844);
export const iPadPortrait = screen("iPad portrait", 834, 1194);
export const iPadLandscape = screen("iPad landscape", 1194, 834);
export const iPhoneLandscape = screen("iPhone landscape", 844, 390);
export const computer = screen("Computer", 1440, 900);

export const menuScreens = {
    iPhone,
    iPadPortrait,
    iPhoneLandscape,
    iPadLandscape,
    computer,
};

export const narrowScreens = { iPhone, iPadPortrait, iPhoneLandscape };

export const testScreens = { iPhone, iPadPortrait, computer };

export const extraTestScreens = {
    "520px": screen("520px", 520, 900),
    "600px": screen("600px", 600, 900),
    "680px": screen("680px", 680, 900),
    "768px": screen("768px", 768, 900),
    "960px": screen("960px", 960, 900),
    "1079px short": screen("1079px short", 1079, 560),
};

// the toolbar's menu lists options; only the story tests read viewports
const viewport = { options: menuScreens, viewports: extraTestScreens };

export const defaultView = (parameters) => ({
    parameters: { viewport, ...parameters },
});

export const screenToShow = (offered, chosen) =>
    offered.includes(chosen) ? chosen : offered[0];

export function onOfferedScreen(story, { parameters }) {
    const [globals, updateGlobals] = useGlobals();

    const offered = Object.keys(parameters.viewport.options);
    const chosen = globals.viewport?.value;
    const shown = screenToShow(offered, chosen);

    if (shown !== chosen) {
        updateGlobals({ viewport: { value: shown, isRotated: false } });
    }

    return story();
}

export function defaultViewport(story) {
    const [, updateGlobals] = useGlobals();
    const opening = useRef(true);

    if (opening.current) {
        updateGlobals({ viewport: { value: undefined, isRotated: false } });
    }

    opening.current = false;

    return story();
}
