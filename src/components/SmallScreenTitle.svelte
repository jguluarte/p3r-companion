<script>
    let { name, card } = $props();

    const isMotionReduced = () =>
        matchMedia("(prefers-reduced-motion: reduce)").matches;

    const scrollToTop = () => {
        const behavior = isMotionReduced() ? "instant" : "smooth";

        window.scrollTo({ top: 0, behavior });
    };
</script>

<titles>
    <name>{name}</name>
    <small-screen-title aria-hidden="true" onclick={scrollToTop}>
        {@render card?.()}{name}
    </small-screen-title>
</titles>
