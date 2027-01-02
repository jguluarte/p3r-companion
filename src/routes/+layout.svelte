<script>
    import "../css/page.scss";

    import { page } from "$app/state";
    import { resolve } from "$app/paths";
    import { goto, afterNavigate, beforeNavigate } from "$app/navigation";

    import Header from "@components/Header.svelte";
    import SaveConflict from "@components/SaveConflict.svelte";

    let { data, children } = $props();

    const game = $derived(data.game);
    const saveFile = $derived(data.saveFile);

    const isBehindPrompt = $derived(Boolean(saveFile.conflict));

    let main;
    let headerHeight = $state();

    const showActiveSchedule = () => {
        if (page.route.id !== "/") goto(resolve("/"));
    };

    const resolveConflict = (level) => saveFile.resolve(level);

    const refreshWhenVisible = () => {
        if (document.visibilityState === "visible") saveFile.refresh();
    };

    beforeNavigate(({ type, to, cancel }) => {
        if (type !== "link" || to.url.href !== location.href) return;

        cancel();
        scrollTo(0, 0);
    });

    afterNavigate(({ type }) => {
        if (type !== "enter") main.focus({ preventScroll: true });
    });
</script>

<svelte:document onvisibilitychange={refreshWhenVisible} />

<Header
    {game}
    {showActiveSchedule}
    {isBehindPrompt}
    bind:height={headerHeight}
/>

<main
    bind:this={main}
    tabindex="-1"
    inert={isBehindPrompt}
    style:--header-height="{headerHeight}px"
>
    {@render children()}
</main>

{#if saveFile.conflict}
    <SaveConflict conflict={saveFile.conflict} resolve={resolveConflict} />
{/if}
