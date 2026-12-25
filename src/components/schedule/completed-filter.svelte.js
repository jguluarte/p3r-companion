import { slide } from "svelte/transition";
import { SvelteMap } from "svelte/reactivity";
import { prefersReducedMotion } from "svelte/motion";

export const HOLD = 2_000;
const LEAVE = 300;

export class CompletedFilter {
    static key = Symbol("CompletedFilter");

    #game;
    #timeouts = new SvelteMap();
    #completedShownOn = $state(null);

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
        const isCompletedShown =
            this.#game.shouldShowCompleted || this.isShowingCompleted(activity);

        return isUncompleted || isHeld || isCompletedShown;
    };

    hasShownActivity = ({ activities }) => activities.some(this.isShown);

    offersCompleted(day) {
        const areCompletedHidden = !this.#game.shouldShowCompleted;
        const hasCompleted = this.countCompleted(day) > 0;

        return (
            areCompletedHidden && hasCompleted && this.#isCurrentDay(day.date)
        );
    }

    countCompleted(day) {
        return day.activities.filter(this.#isCompleted).length;
    }

    isShowingCompleted({ date }) {
        const isShownDay = date.getTime() === this.#completedShownOn;

        return isShownDay && this.#isCurrentDay(date);
    }

    showCompleted(day) {
        this.#completedShownOn = day.date.getTime();
    }

    hideCompleted() {
        this.#completedShownOn = null;
    }

    #isCompleted = (activity) => this.#game.activities.isCompleted(activity);

    #isCurrentDay = (date) => date.getTime() === this.#game.date.getTime();
}

export function leave(element) {
    if (prefersReducedMotion.current) return { duration: 0 };

    return slide(element, { duration: LEAVE });
}
