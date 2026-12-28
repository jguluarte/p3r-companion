<script>
    import { prefersReducedMotion } from "svelte/motion";

    let { name, card } = $props();

    const scrollToTop = () => {
        const behavior = prefersReducedMotion.current ? "instant" : "smooth";

        window.scrollTo({ top: 0, behavior });
    };
</script>

<titles>
    <name>{name}</name>
    <small-screen-title aria-hidden="true" onclick={scrollToTop}>
        {@render card?.()}{name}
    </small-screen-title>
</titles>
