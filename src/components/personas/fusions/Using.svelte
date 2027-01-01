<script>
    import { page } from "$app/state";

    import FusionGroup from "./Group.svelte";
    import Ingredient from "./Ingredient.svelte";
    import PersonaLink from "../PersonaLink.svelte";
    import CompendiumCard from "../CompendiumCard.svelte";

    let   { recipes, ...panel } = $props();

    const { game } = page.data;
</script>

<FusionGroup
    title="As a component"
    {recipes}
    listPersonas={({ partner, result }) => [partner, result]}
    levelFilter={({ result }) => game.canFuse(result)}
    partnerFilter={game.hasPartner}
    isSearchable
    {...panel}
>

    {#snippet row({ partner, result })}
        <fusion>
            <Ingredient persona={partner} />
            <operator></operator>

            <result data-arcana={result.arcana}>
                <CompendiumCard persona={result} />
                <name><PersonaLink persona={result} /></name>
                <arcana>{result.arcana}</arcana>
                <level>Lvl {result.level}</level>
            </result>
        </fusion>
    {/snippet}

</FusionGroup>
