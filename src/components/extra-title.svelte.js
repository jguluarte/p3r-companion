import { fly } from "svelte/transition";
import { prefersReducedMotion } from "svelte/motion";

export class ExtraTitle {
    static key = Symbol("ExtraTitle");

    #currentText = $state();
    #isPageTitleOutOfView = $state(false);
    #headerHeight;

    constructor(currentHeaderHeight) {
        this.#headerHeight = $derived.by(currentHeaderHeight);
    }

    get text() {
        return this.#currentText();
    }

    repeat(currentText) {
        this.#currentText = currentText;
    }

    shouldRender() {
        return this.#isPageTitleOutOfView;
    }

    whenOutOfView = (element) => {
        if (this.#headerHeight === undefined) return;

        const underHeader = `-${this.#headerHeight}px 0px 0px 0px`;

        const observer = new IntersectionObserver(
            ([{ isIntersecting }]) => {
                this.#isPageTitleOutOfView = !isIntersecting;
            },
            { rootMargin: underHeader },
        );

        observer.observe(element);

        return () => {
            observer.disconnect();

            this.#isPageTitleOutOfView = false;
        };
    };
}

// the name comes up into the header from the page it scrolled out of
export function arrive(element) {
    if (prefersReducedMotion.current) return { duration: 0 };

    return fly(element, { y: 6, duration: 200 });
}
