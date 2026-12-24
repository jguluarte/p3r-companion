<script>
    import { page } from "$app/state";

    import { NameFilter } from "@components/personas/name-filter.svelte.js";

    import Ingredient from "./Ingredient.svelte";
    import PersonaLink from "./PersonaLink.svelte";

    let { persona, ...panel } = $props();

    const { normalFusion, compendium } = page.data.game;
    const filter = new NameFilter();

    const recipes = $derived(
        normalFusion.recipesUsing(persona)
            .filter(({ partner, result }) => filter.matchesAny(partner, result))
    );
</script>

<starting-from {...panel}>
    <title>As a component</title>

    <input
        type="search"
        placeholder="Filter by name"
        bind:value={filter.text}
    />

    {#each recipes as { partner, result } (partner.name)}
        <fusion>
            <Ingredient persona={partner} />

            <result
                data-arcana={result.arcana.name}
                data-registered={compendium.has(result)}
            >
                <name><PersonaLink persona={result} /></name>
                <arcana>{result.arcana.name}</arcana>
                <level>Lvl {result.level}</level>
            </result>
        </fusion>
    {/each}

    {#if !recipes.length}
        <none>None</none>
    {/if}
</starting-from>
