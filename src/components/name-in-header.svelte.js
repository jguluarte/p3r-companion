import { fly } from "svelte/transition";
import { prefersReducedMotion } from "svelte/motion";

// The name of what a page is about, repeated in the header while the page's
// own copy of it is scrolled out of view
class NameInHeader {
    current = $state();

    whenOutOfView = (name) => (element) => {
        const observer = new IntersectionObserver(([{ isIntersecting }]) => {
            this.current = isIntersecting ? undefined : name;
        });

        observer.observe(element);

        return () => {
            observer.disconnect();

            this.current = undefined;
        };
    };
}

export const nameInHeader = new NameInHeader();

// the name comes up into the header from the page it scrolled out of
export function arrive(element) {
    if (prefersReducedMotion.current) return { duration: 0 };

    return fly(element, { y: 6, duration: 200 });
}
