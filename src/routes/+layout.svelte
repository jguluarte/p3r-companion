<script>
    import "../css/page.scss";

    import { page } from "$app/state";
    import { setContext } from "svelte";
    import { goto, afterNavigate } from "$app/navigation";

    import { Save } from "@js/save.js";
    import { Game } from "@js/game.svelte.js";
    import { TIMELINE } from "@js/schedule/timeline.js";

    import Header from "@components/Header.svelte";

    let { children } = $props();

    const save = Save.read();
    const game = save ? new Game(TIMELINE, save) : Game.newGame(TIMELINE);

    setContext(Game, game);

    let main;

    const showActiveSchedule = async () => {
        if (page.route.id !== "/") await goto("#/", { replaceState: true });

        document.querySelector("day[aria-current=date]")?.scrollIntoView();
    };

    afterNavigate(({ type }) => {
        if (type !== "enter") main.focus({ preventScroll: true });
    });
</script>

<Header {game} {showActiveSchedule} />

<main bind:this={main} tabindex="-1">
    {@render children()}
</main>
