<script>
    import "../css/page.scss";

    import { page } from "$app/state";
    import { goto, afterNavigate, invalidateAll } from "$app/navigation";

    import Header from "@components/Header.svelte";
    import SaveConflict from "@components/SaveConflict.svelte";

    let { data, children } = $props();

    const game = $derived(data.game);
    const saveFile = $derived(data.saveFile);

    // the page behind the prompt of a save conflict is out of reach
    const isBehindPrompt = $derived(Boolean(saveFile.conflict));

    let main;
    let headerHeight = $state();

    const showActiveSchedule = () => {
        if (page.route.id !== "/") goto("#/", { replaceState: true });
    };

    const load = async (save) => {
        await saveFile.conflict.resolve(save);
        await invalidateAll();
    };

    afterNavigate(({ type }) => {
        if (type !== "enter") main.focus({ preventScroll: true });
    });
</script>

<Header
    {game}
    {showActiveSchedule}
    {isBehindPrompt}
    bind:height={headerHeight}
>
    <main
        bind:this={main}
        tabindex="-1"
        inert={isBehindPrompt}
        style:--header-height="{headerHeight}px"
    >
        {@render children()}
    </main>
</Header>

{#if saveFile.conflict}
    <SaveConflict conflict={saveFile.conflict} {load} />
{/if}
