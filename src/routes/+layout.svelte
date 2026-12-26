<script>
    import "../css/page.scss";

    import { setContext } from "svelte";
    import { page } from "$app/state";
    import { goto, afterNavigate, invalidateAll } from "$app/navigation";

    import Header from "@components/Header.svelte";
    import SaveConflict from "@components/SaveConflict.svelte";

    // FIXME(#237 review): "haaaate this." The review rejects the layout
    // building `NameInHeader` from the header's height and setting it as
    // context for the pages. What replaces it is not decided
    import { NameInHeader } from "@components/name-in-header.svelte.js";

    let { data, children } = $props();

    const game = $derived(data.game);
    const saveFile = $derived(data.saveFile);

    // the page behind the prompt of a save conflict is out of reach
    const isBehindPrompt = $derived(Boolean(saveFile.conflict));

    let main;
    let headerHeight = $state();

    const nameInHeader = new NameInHeader(() => headerHeight);

    setContext(NameInHeader.key, nameInHeader);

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
    pageName={nameInHeader.current}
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
    <SaveConflict conflict={saveFile.conflict} {load} />
{/if}
