<script>
    import "../css/page.css";

    import { page } from "$app/state";
    import { goto, afterNavigate } from "$app/navigation";

    import { Game } from "@js/game.svelte.js";

    import Header from "@components/Header.svelte";

    let { children } = $props();

    const game = new Game();

    let main;

    const showActiveSchedule = () => {
        if (page.route.id !== "/") goto("#/", { replaceState: true });
    };

    afterNavigate(({ type }) => {
        if (type !== "enter") main.focus({ preventScroll: true });
    });
</script>

<Header {game} {showActiveSchedule} />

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
