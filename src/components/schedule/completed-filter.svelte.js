import { flip } from "svelte/animate";
import { slide } from "svelte/transition";
import { SvelteMap, SvelteSet } from "svelte/reactivity";
import { prefersReducedMotion } from "svelte/motion";

export const HIDING_DELAY = 2_000;
const ANIMATION_DURATION = 300;

export class CompletedFilter {
    static key = Symbol("CompletedFilter");

    #game;
    #timeouts = new SvelteMap();
    #dayShowingCompleted = $state(null);
    #activitiesShowingAcquired = new SvelteSet();

    constructor(currentGame) {
        this.#game = $derived.by(currentGame);
    }

    delayHiding = (activity) => {
        const endDelay = () => this.#timeouts.delete(activity);

        clearTimeout(this.#timeouts.get(activity));
        this.#timeouts.set(activity, setTimeout(endDelay, HIDING_DELAY));
    };

    isDelayed = (activity) => this.#timeouts.has(activity);

    shouldShow = (activity) => {
        const isIncomplete = !this.#isCompleted(activity);

        return (
            isIncomplete ||
            this.isDelayed(activity) ||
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

    isCurrentDay = ({ date }) => date.getTime() === this.#currentDay;

    countCompleted(day) {
        const counts = day.activities.map(this.#countCompletedRows);

        return counts.reduce((total, count) => total + count, 0);
    }

    get isTodayExpanded() {
        return this.#dayShowingCompleted === this.#currentDay;
    }

    showCompleted() {
        this.#dayShowingCompleted = this.#currentDay;
    }

    hideCompleted() {
        this.#dayShowingCompleted = null;
    }

    shouldShowCompleted = (activity) => {
        if (this.#game.settings.shouldShowCompleted) return true;

        return this.isTodayExpanded && this.isCurrentDay(activity);
    };

    isShowingAcquired = (activity) =>
        this.#activitiesShowingAcquired.has(activity);

    showAcquired(activity) {
        this.#activitiesShowingAcquired.add(activity);
    }

    hideAcquired(activity) {
        this.#activitiesShowingAcquired.delete(activity);
    }

    shouldShowAcquired = (activity) =>
        this.shouldShowCompleted(activity) || this.isShowingAcquired(activity);

    #isCompleted = (activity) => this.#game.isCompleted(activity);

    #shouldStayInPlace = (activity) =>
        this.#isAhead(activity) && !activity.personas;

    // nothing after a delayed activity moves until its delay ends
    #isAhead = (activity) => {
        const delayed = [...this.#timeouts.keys()];
        const isAfterDelayed = delayed.some((other) => activity.isAfter(other));

        return isAfterDelayed || !this.#game.hasReached(activity);
    };

    #countCompletedRows = (activity) => {
        if (this.#shouldStayInPlace(activity)) return 0;
        if (this.#isCompleted(activity)) return 1;

        const { personas = [] } = activity;

        return this.#game.compendium.countRegistered(personas);
    };

    // the day showing completed stays current so the whole day leaves together
    get #currentDay() {
        const day = this.#dayShowingCompleted;

        return this.#isHiding(day) ? day : this.#game.date.getTime();
    }

    #isHiding = (day) => {
        const isOnThatDay = (activity) => activity.date.getTime() === day;

        return [...this.#timeouts.keys()].some(isOnThatDay);
    };
}

export function collapse(element) {
    if (prefersReducedMotion.current) return { duration: 0 };

    return slide(element, { duration: ANIMATION_DURATION });
}

export function reorder(element, positions) {
    if (prefersReducedMotion.current) return { duration: 0 };

    return flip(element, positions, { duration: ANIMATION_DURATION });
}
