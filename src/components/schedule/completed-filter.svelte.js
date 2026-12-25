import { slide } from "svelte/transition";
import { SvelteMap } from "svelte/reactivity";
import { prefersReducedMotion } from "svelte/motion";

export const HOLD = 2_000;
const LEAVE = 300;

export class CompletedFilter {
    static key = Symbol("CompletedFilter");

    #game;
    #timeouts = new SvelteMap();

    constructor(currentGame) {
        this.#game = $derived.by(currentGame);
    }

    hold = (activity) => {
        const release = () => this.#timeouts.delete(activity);

        clearTimeout(this.#timeouts.get(activity));
        this.#timeouts.set(activity, setTimeout(release, HOLD));
    };

    isShown = (activity) => {
        const isUncompleted = !this.#isCompleted(activity);
        const isHeld = this.#timeouts.has(activity);

        return isUncompleted || isHeld || this.#game.shouldShowCompleted;
    };

    hasShownActivity = ({ activities }) => activities.some(this.isShown);

    #isCompleted = (activity) => this.#game.activities.isCompleted(activity);
}

export function leave(element) {
    if (prefersReducedMotion.current) return { duration: 0 };

    return slide(element, { duration: LEAVE });
}
