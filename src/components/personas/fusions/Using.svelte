<script>
    import { page } from "$app/state";

    import FusionGroup from "./Group.svelte";
    import Ingredient from "./Ingredient.svelte";
    import PersonaLink from "../PersonaLink.svelte";
    import CompendiumCard from "../CompendiumCard.svelte";

    let   { persona, ...panel } = $props();

    const { normalFusion } = page.data;
    const { compendium } = page.data.game;
</script>

<FusionGroup
    title="As a component"
    recipes={normalFusion.recipesUsing(persona)}
    filterBy={({ partner, result }) => [partner, result]}
    {...panel}
>

    {#snippet row({ partner, result })}
        <fusion>
            <Ingredient persona={partner} />

            <result
                data-arcana={result.arcana}
                data-registered={compendium.has(result)}
            >
                <CompendiumCard persona={result} />
                <name><PersonaLink persona={result} /></name>
                <arcana>{result.arcana}</arcana>
                <level>Lvl {result.level}</level>
            </result>
        </fusion>
    {/snippet}

</FusionGroup>
