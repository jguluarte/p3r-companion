import { INITIAL_VIEWPORTS } from "storybook/viewport";
import { useRef, useGlobals } from "storybook/preview-api";

const { iphone14pro, ipad11p } = INITIAL_VIEWPORTS;

const computer = {
    name: "Computer",
    type: "desktop",
    styles: { width: "1440px", height: "900px" },
};

const viewport = { options: { iphone14pro, ipad11p, computer } };

export const testScreens = {
    iPhone: "iphone14pro",
    iPadPortrait: "ipad11p",
    computer: "computer",
};

export const defaultView = (parameters) => ({
    parameters: { viewport, ...parameters },
});

export const screenToShow = (menu, chosen) =>
    menu.includes(chosen) ? chosen : menu[0];

export function showScreenFromMenu(story, { parameters }) {
    const [globals, updateGlobals] = useGlobals();

    const menu = Object.keys(parameters.viewport.options);
    const chosen = globals.viewport?.value;
    const shown = screenToShow(menu, chosen);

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
