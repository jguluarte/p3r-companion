<script>
    import { prefersReducedMotion } from "svelte/motion";

    let { name, card } = $props();

    let titleWidth = $state(0);
    let widthBesideDate = $state(0);

    const fitsBesideDate = $derived(titleWidth <= widthBesideDate);

    const scrollToTop = () => {
        const behavior = prefersReducedMotion.current ? "instant" : "smooth";

        window.scrollTo({ top: 0, behavior });
    };
</script>

<titles data-fits-beside-date={fitsBesideDate}>
    <name>{name}</name>
    <beside-date bind:offsetWidth={widthBesideDate}>
        <small-screen-title
            aria-hidden="true"
            onclick={scrollToTop}
            bind:offsetWidth={titleWidth}
        >
            {@render card?.()}{name}
        </small-screen-title>
    </beside-date>
</titles>
