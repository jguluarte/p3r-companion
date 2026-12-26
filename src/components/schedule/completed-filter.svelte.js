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

        return isUncompleted || isHeld || this.isCompletedShown(activity);
    };

    hasShownActivity = ({ activities }) => activities.some(this.isShown);

    canShowCompleted(day) {
        const areCompletedHidden = !this.#game.settings.shouldShowCompleted;
        const hasCompleted = this.countCompleted(day) > 0;

        return (
            areCompletedHidden && hasCompleted && this.#isCurrentDay(day.date)
        );
    }

    countCompleted(day) {
        const counts = day.activities.map(this.#countCompletedIn);

        return counts.reduce((total, count) => total + count, 0);
    }

    get isShowingCompleted() {
        return this.#completedShownOn === this.#currentDay;
    }

    showCompleted() {
        this.#completedShownOn = this.#game.date.getTime();
    }

    hideCompleted() {
        this.#completedShownOn = null;
    }

    isCompletedShown = (activity) => {
        const isOnShownDay =
            this.isShowingCompleted && this.#isCurrentDay(activity.date);

        return this.#game.settings.shouldShowCompleted || isOnShownDay;
    };

    #isCompleted = (activity) => this.#game.isCompleted(activity);

    #countCompletedIn = (activity) => {
        if (this.#isCompleted(activity)) return 1;

        const { personas = [] } = activity;
        const { registered } = this.#game.compendium;

        return personas.filter((p) => registered.includes(p)).length;
    };

    #isCurrentDay = (date) => date.getTime() === this.#currentDay;

    // the day shown keeps its place while a line just checked off on it
    // is held, so the whole day leaves together
    get #currentDay() {
        const shownOn = this.#completedShownOn;
        const gameDay = this.#game.date.getTime();

        return this.#hasLineHeldOn(shownOn) ? shownOn : gameDay;
    }

    #hasLineHeldOn = (day) => {
        const isOnThatDay = (activity) => activity.date.getTime() === day;

        return [...this.#timeouts.keys()].some(isOnThatDay);
    };
}

export function leave(element) {
    if (prefersReducedMotion.current) return { duration: 0 };

    return slide(element, { duration: LEAVE });
}
