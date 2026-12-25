<script>
    import { page } from "$app/state";

    import FusionGroup from "./Group.svelte";
    import Ingredient from "./Ingredient.svelte";
    import PersonaLink from "../PersonaLink.svelte";
    import Registration from "../Registration.svelte";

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
        {@const isRegistered = compendium.has(result)}

        <fusion>
            <Ingredient persona={partner} />

            <result data-arcana={result.arcana} data-registered={isRegistered}>
                <name>
                    <Registration {isRegistered} />
                    <PersonaLink persona={result} />
                </name>
                <arcana>{result.arcana}</arcana>
                <level>Lvl {result.level}</level>
            </result>
        </fusion>
    {/snippet}

</FusionGroup>
