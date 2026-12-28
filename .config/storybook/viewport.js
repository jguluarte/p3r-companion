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

export const testScreens = { iPhone, iPadPortrait, computer };

const windowAt = (width) => screen(`${width}px`, width, 900);

export const betweenDevices = {
    "520px": windowAt(520),
    "600px": windowAt(600),
    "680px": windowAt(680),
    "768px": windowAt(768),
    "960px": windowAt(960),
    "1079px": windowAt(1079),
};

// the toolbar's menu lists options; only the story tests read viewports
const viewport = { options: menuScreens, viewports: betweenDevices };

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
