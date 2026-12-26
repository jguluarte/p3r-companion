import { fly } from "svelte/transition";
import { prefersReducedMotion } from "svelte/motion";

// TODO(#237 review): a `PageName` component, used the way `PageTitle` is
// (`<PageName name={persona.name} />`), draws the name and watches it. It
// takes the place of each page's `getContext` plus
// `{@attach nameInHeader.whenOutOfView(name)}`, in
// `personas/PersonaDetail.svelte` and `routes/skills/[name]/+page.svelte`

// The name of what a page is about, repeated in the header while the page's
// own copy of it is scrolled out of view
export class NameInHeader {
    static key = Symbol("NameInHeader");

    #name = $state();
    #headerHeight;

    constructor(currentHeaderHeight) {
        this.#headerHeight = $derived.by(currentHeaderHeight);
    }

    get current() {
        return this.#name;
    }

    // Attached to the element that shows the page's name. Under the header
    // is out of view, so the header's height is left out of what is watched
    whenOutOfView = (name) => (element) => {
        const underHeader = `-${this.#headerHeight}px 0px 0px 0px`;

        const observer = new IntersectionObserver(
            ([{ isIntersecting }]) => {
                this.#name = isIntersecting ? undefined : name;
            },
            { rootMargin: underHeader },
        );

        observer.observe(element);

        return () => {
            observer.disconnect();

            this.#name = undefined;
        };
    };
}

// the name comes up into the header from the page it scrolled out of
export function arrive(element) {
    if (prefersReducedMotion.current) return { duration: 0 };

    return fly(element, { y: 6, duration: 200 });
}
