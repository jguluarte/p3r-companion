<script>
    import { FUSION } from "@constants";

    import Pair from "@components/personas/fusions/Pair.svelte";
    import PersonaLink from "@components/personas/PersonaLink.svelte";
    import SpecialRecipe from "@components/personas/fusions/SpecialRecipe.svelte";

    let { persona, recipes } = $props();

    const id = $props.id();

    const _map = new Map([
        [FUSION.normal,  Pair],
        [FUSION.special, SpecialRecipe],
    ]);

    const Recipe = $derived(_map.get(persona.fusionType));

    let popover, opener;
    let isShown = $state(false);

    export function show(checkbox) {
        opener = checkbox;
        popover.showPopover({ source: checkbox });
        popover.focus();
    }

    function ontoggle({ newState }) {
        isShown = newState === "open";

        if (!isShown) opener.focus({ preventScroll: true });
    }
</script>

{#if isShown}
    <overlay></overlay>
{/if}

<fusion-ingredients
    popover="auto"
    role="dialog"
    aria-labelledby={id}
    tabindex="-1"
    bind:this={popover}
    {ontoggle}
>
    <header {id}><PersonaLink {persona} /></header>

    {#each recipes as recipe (recipe)}
        <Recipe ingredients={recipe} />
    {:else}
        <none>No recipe yet with the Personas you've unlocked</none>
    {/each}
</fusion-ingredients>
