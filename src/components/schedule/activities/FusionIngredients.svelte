<script>
    import { page } from "$app/state";

    import { FUSION } from "@constants";

    import Pair from "@components/personas/fusions/Pair.svelte";
    import PersonaLink from "@components/personas/PersonaLink.svelte";
    import SpecialRecipe from "@components/personas/fusions/SpecialRecipe.svelte";

    let { persona } = $props();

    const { compendium } = page.data.game;
    const id = $props.id();

    const _map = new Map([
        [FUSION.normal,  Pair],
        [FUSION.special, SpecialRecipe],
    ]);

    const Recipe = $derived(_map.get(persona.fusionType));
    const recipes = $derived(compendium.formulaFor(persona));

    let popover;

    export function show(checkbox) {
        popover.showPopover({ source: checkbox });
        popover.focus();
    }
</script>

<fusion-ingredients
    popover="auto"
    role="dialog"
    aria-labelledby={id}
    tabindex="-1"
    bind:this={popover}
>
    <header {id}><PersonaLink {persona} /></header>

    {#each recipes as recipe}
        <Recipe ingredients={recipe} />
    {:else}
        <none>No recipe yet with the Personas you've unlocked</none>
    {/each}
</fusion-ingredients>
