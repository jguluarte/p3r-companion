<script>
    import { page } from "$app/state";

    import FusionGroup from "./Group.svelte";
    import Ingredient from "./Ingredient.svelte";
    import PersonaLink from "../PersonaLink.svelte";
    import CompendiumCard from "../CompendiumCard.svelte";

    let   { persona, ...panel } = $props();

    const { compendium } = page.data.game;

    const listPersonas = ({ partner, result }) => [persona, partner, result];
</script>

<FusionGroup
    title="As a component"
    recipes={compendium.recipesUsing(persona)}
    filterBy={({ partner, result }) => [partner, result]}
    {listPersonas}
    {...panel}
>

    {#snippet row({ partner, result })}
        <fusion>
            <Ingredient persona={partner} />

            <result data-arcana={result.arcana}>
                <CompendiumCard persona={result} />
                <name><PersonaLink persona={result} /></name>
                <arcana>{result.arcana}</arcana>
                <level>Lvl {result.level}</level>
            </result>
        </fusion>
    {/snippet}

</FusionGroup>
