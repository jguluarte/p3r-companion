<script>
    import { page } from "$app/state";

    import { NameFilter } from "@components/personas/name-filter.svelte.js";

    import PersonaLink from "./PersonaLink.svelte";

    let { persona } = $props();

    const { normalFusion, compendium } = page.data.game;
    const filter = new NameFilter();

    const recipes = $derived(
        normalFusion.recipesUsing(persona)
            .filter(({ partner, result }) => filter.matchesAny(partner, result))
    );
</script>

{#snippet details(persona)}
    <name><PersonaLink {persona} /></name>
    <arcana>{persona.arcana.name}</arcana>
    <level>Lvl {persona.level}</level>
{/snippet}

<recipes-using>
    <title>Recipes using {persona.name}</title>

    <input
        type="search"
        placeholder="Filter by name"
        bind:value={filter.text}
    />

    {#each recipes as { partner, result } (partner.name)}
        <fusion>
            <ingredient
                data-arcana={partner.arcana.name}
                data-registered={compendium.has(partner)}
            >
                {@render details(partner)}
            </ingredient>

            <result
                data-arcana={result.arcana.name}
                data-registered={compendium.has(result)}
            >
                {@render details(result)}
            </result>
        </fusion>
    {/each}

    {#if !recipes.length}
        <none>None</none>
    {/if}
</recipes-using>
