<script>
    let { name, badge } = $props();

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
        {@render badge?.()}{name}
    </small-screen-title>
</titles>
