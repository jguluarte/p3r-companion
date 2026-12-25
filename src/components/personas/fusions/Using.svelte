<script>
    import { page } from "$app/state";

    import FusionGroup from "./Group.svelte";
    import Ingredient from "./Ingredient.svelte";
    import PersonaLink from "../PersonaLink.svelte";
    import RegisteredMark from "../RegisteredMark.svelte";

    let   { persona, ...panel } = $props();

    const { normalFusion } = page.data;
    const { compendium } = page.data.game;

    const recipes = $derived(normalFusion.recipesUsing(persona));
    const fusions = $derived(recipes.length === 1 ? "fusion" : "fusions");

    const count = $derived(
        `${persona.name} goes into ${recipes.length} ${fusions}`
    );
</script>

<FusionGroup
    title="As a component"
    intro={recipes.length ? count : undefined}
    {recipes}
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
                <RegisteredMark persona={result} />
                <name><PersonaLink persona={result} /></name>
                <arcana>{result.arcana}</arcana>
                <level>Lv {result.level}</level>
            </result>
        </fusion>
    {/snippet}

</FusionGroup>
