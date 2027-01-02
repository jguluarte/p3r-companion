import { INITIAL_VIEWPORTS } from "storybook/viewport";
import { useRef, useGlobals } from "storybook/preview-api";

import { MAX_LEVEL } from "@constants";

const { iphone14pro, ipad11p } = INITIAL_VIEWPORTS;

const computer = {
    name: "Computer",
    type: "desktop",
    styles: { width: "100%", height: "100%" },
};

const viewport = { options: { iphone14pro, ipad11p, computer } };

const defaultSave = { player_level: MAX_LEVEL };

export const defaultView = (parameters) => ({
    parameters: {
        viewport,
        ...parameters,
        save: { ...defaultSave, ...parameters?.save },
    },
});

export function defaultViewport(story) {
    const [, updateGlobals] = useGlobals();
    const opening = useRef(true);

    if (opening.current) {
        updateGlobals({ viewport: { value: undefined, isRotated: false } });
    }

    opening.current = false;

    return story();
}
