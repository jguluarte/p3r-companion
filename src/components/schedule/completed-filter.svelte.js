import { slide } from "svelte/transition";
import { SvelteMap } from "svelte/reactivity";
import { prefersReducedMotion } from "svelte/motion";

export const HIDING_DELAY = 2_000;
const LEAVE = 300;

export class CompletedFilter {
    static key = Symbol("CompletedFilter");

    #game;
    #delays = new SvelteMap();
    #completedShownOn = $state(null);

    constructor(currentGame) {
        this.#game = $derived.by(currentGame);
    }

    delayHiding = (activity) => {
        const endDelay = () => this.#delays.delete(activity);

        clearTimeout(this.#delays.get(activity));
        this.#delays.set(activity, setTimeout(endDelay, HIDING_DELAY));
    };

    shouldShow = (activity) => {
        const isUncompleted = !this.#isCompleted(activity);
        const isDelayed = this.#delays.has(activity);

        return isUncompleted || isDelayed || this.shouldShowCompleted(activity);
    };

    hasActivityToShow = ({ activities }) => activities.some(this.shouldShow);

    shouldOfferShowCompleted(day) {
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

    shouldShowCompleted = (activity) => {
        const isOnShownDay =
            this.isShowingCompleted && this.#isCurrentDay(activity.date);

        return this.#game.settings.shouldShowCompleted || isOnShownDay;
    };

    #isCompleted = (activity) => this.#game.isCompleted(activity);

    #countCompletedIn = (activity) => {
        if (this.#isCompleted(activity)) return 1;

        const { personas = [] } = activity;

        return this.#game.compendium.countOf(personas);
    };

    #isCurrentDay = (date) => date.getTime() === this.#currentDay;

    // the day shown keeps its place while hiding a line just checked off
    // on it is delayed, so the whole day leaves together
    get #currentDay() {
        const shownOn = this.#completedShownOn;
        const gameDay = this.#game.date.getTime();

        return this.#isHidingDelayedOn(shownOn) ? shownOn : gameDay;
    }

    #isHidingDelayedOn = (day) => {
        const isOnThatDay = (activity) => activity.date.getTime() === day;

        return [...this.#delays.keys()].some(isOnThatDay);
    };
}

export function leave(element) {
    if (prefersReducedMotion.current) return { duration: 0 };

    return slide(element, { duration: LEAVE });
}
