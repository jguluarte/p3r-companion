<script>
    import { page } from "$app/state";

    import FusionGroup from "./Group.svelte";
    import Ingredient from "./Ingredient.svelte";
    import PersonaLink from "../PersonaLink.svelte";
    import RegisteredMark from "../RegisteredMark.svelte";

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
                <name>
                    <PersonaLink persona={result} />
                    <RegisteredMark persona={result} />
                </name>
                <arcana-level>
                    <arcana>{result.arcana}</arcana>
                    <level>Lvl {result.level}</level>
                </arcana-level>
            </result>
        </fusion>
    {/snippet}

</FusionGroup>
