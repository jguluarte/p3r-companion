<script>
    import "../css/page.scss";

    import { page } from "$app/state";
    import { goto, afterNavigate } from "$app/navigation";

    import Header from "@components/Header.svelte";

    let { children } = $props();

    let main;

    const showActiveSchedule = () => {
        if (page.route.id !== "/") goto("#/", { replaceState: true });
    };

    afterNavigate(({ type }) => {
        if (type !== "enter") main.focus({ preventScroll: true });
    });
</script>

<Header date="4/18" timeOfDay="Evening" {showActiveSchedule} />

<main bind:this={main} tabindex="-1">
    {@render children()}
</main>

<style>
    main {
        max-width: 1400px;
        margin: auto;
        padding: 0 max(12px, env(safe-area-inset-right)) 0
            max(12px, env(safe-area-inset-left));
    }

    main:focus-visible {
        outline: none;
    }
</style>
