import { slide } from "svelte/transition";
import { SvelteMap } from "svelte/reactivity";
import { prefersReducedMotion } from "svelte/motion";

export const HIDING_DELAY = 2_000;
const LEAVE = 300;

export class CompletedFilter {
    static key = Symbol("CompletedFilter");

    #game;
    #timeouts = new SvelteMap();
    #completedShownOn = $state(null);

    constructor(currentGame) {
        this.#game = $derived.by(currentGame);
    }

    delayHiding = (activity) => {
        const endDelay = () => this.#timeouts.delete(activity);

        clearTimeout(this.#timeouts.get(activity));
        this.#timeouts.set(activity, setTimeout(endDelay, HIDING_DELAY));
    };

    shouldShow = (activity) => {
        const isIncomplete = !this.#isCompleted(activity);
        const isDelayed = this.#timeouts.has(activity);

        return (
            isIncomplete ||
            isDelayed ||
            this.#shouldStayInPlace(activity) ||
            this.shouldShowCompleted(activity)
        );
    };

    hasActivityToShow = ({ activities }) => activities.some(this.shouldShow);

    shouldOfferShowCompleted(day) {
        const areCompletedHidden = !this.#game.settings.shouldShowCompleted;
        const hasCompleted = this.countCompleted(day) > 0;

        return areCompletedHidden && hasCompleted && this.isCurrentDay(day);
    }

    // asked of a day, and of an activity for the day it is on
    isCurrentDay = ({ date }) => date.getTime() === this.#currentDay;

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
            this.isShowingCompleted && this.isCurrentDay(activity);

        return this.#game.settings.shouldShowCompleted || isOnShownDay;
    };

    #isCompleted = (activity) => this.#game.isCompleted(activity);

    #shouldStayInPlace = (activity) => {
        const isAhead = !this.#hasReached(activity);

        return isAhead && !activity.personas;
    };

    // nothing past a line whose hiding is delayed moves until the delay ends
    #hasReached = (activity) => {
        const delayed = [...this.#timeouts.keys()];
        const isAfterDelayed = delayed.some((line) => activity.isAfter(line));

        return this.#game.hasReached(activity) && !isAfterDelayed;
    };

    #countCompletedIn = (activity) => {
        if (this.#shouldStayInPlace(activity)) return 0;
        if (this.#isCompleted(activity)) return 1;

        const { personas = [] } = activity;

        return this.#game.compendium.countOf(personas);
    };

    // the day shown keeps its place while hiding a line just checked off
    // on it is delayed, so the whole day leaves together
    get #currentDay() {
        const shownOn = this.#completedShownOn;
        const gameDay = this.#game.date.getTime();

        return this.#isHiding(shownOn) ? shownOn : gameDay;
    }

    #isHiding = (day) => {
        const isOnThatDay = (activity) => activity.date.getTime() === day;

        return [...this.#timeouts.keys()].some(isOnThatDay);
    };
}

export function leave(element) {
    if (prefersReducedMotion.current) return { duration: 0 };

    return slide(element, { duration: LEAVE });
}
