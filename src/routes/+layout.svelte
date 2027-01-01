<script>
    import "../css/page.scss";

    import { page } from "$app/state";
    import { resolve } from "$app/paths";
    import {
        goto,
        afterNavigate,
        invalidateAll,
        beforeNavigate,
    } from "$app/navigation";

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

    const load = async (save) => {
        await saveFile.conflict.resolve(save);
        await invalidateAll();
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
    {#key game}
        {@render children()}
    {/key}
</main>

{#if saveFile.conflict}
    <SaveConflict conflict={saveFile.conflict} {load} />
{/if}
