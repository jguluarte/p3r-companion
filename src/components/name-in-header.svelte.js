import { fly } from "svelte/transition";
import { prefersReducedMotion } from "svelte/motion";

// The name of what a page is about, repeated in the header while the page's
// own copy of it is scrolled out of view
class NameInHeader {
    current = $state();

    // Attached to the element that shows the page's name. Under the header
    // is out of view, so the header's height is left out of what is watched
    whenOutOfView = (name) => (element) => {
        let observer;

        const watch = () => {
            const style = getComputedStyle(element);
            const headerHeight = style.getPropertyValue("--header-height");
            const underHeader = `-${headerHeight} 0px 0px 0px`;

            observer = new IntersectionObserver(
                ([{ isIntersecting }]) => {
                    this.current = isIntersecting ? undefined : name;
                },
                { rootMargin: underHeader },
            );

            observer.observe(element);
        };

        const frame = requestAnimationFrame(watch);

        return () => {
            cancelAnimationFrame(frame);
            observer?.disconnect();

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
