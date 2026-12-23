<script>
    import "../css/page.scss";

    import { page } from "$app/state";
    import { goto, afterNavigate } from "$app/navigation";

    import Header from "@components/Header.svelte";
    import SaveConflict from "@components/SaveConflict.svelte";

    let { data, children } = $props();

    const game = $derived(data.game);

    let main;
    let headerHeight = $state();

    const showActiveSchedule = () => {
        if (page.route.id !== "/") goto("#/", { replaceState: true });
    };

    afterNavigate(({ type }) => {
        if (type !== "enter") main.focus({ preventScroll: true });
    });
</script>

<Header {game} {showActiveSchedule} bind:height={headerHeight} />

<main bind:this={main} tabindex="-1" style:--header-height="{headerHeight}px">
    {#if game.conflict}
        <SaveConflict conflict={game.conflict} />
    {:else}
        {@render children()}
    {/if}
</main>
