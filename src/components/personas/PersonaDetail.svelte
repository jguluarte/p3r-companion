<script>
    import Stats from "./Stats.svelte";
    import Moveset from "./Moveset.svelte";
    import Recipes from "./Recipes.svelte";
    import RecipesUsing from "./RecipesUsing.svelte";
    import ElementalAffinities from "./ElementalAffinities.svelte";

    let { persona } = $props();
</script>

<persona data-arcana={persona.arcana.name}>
    <header>
        <name>{persona.name}</name>
        <arcana>{persona.arcana.name}</arcana>
        <level>Lvl <value>{persona.level}</value></level>
    </header>

    <affinities>
        <title>Affinities</title>
        <ElementalAffinities {persona} />
    </affinities>

    <Stats {persona} />

    <Moveset {persona} />

    {#if !persona.isSpecialFusion && !persona.isDLC}
        <Recipes {persona} />
    {/if}

    {#if !persona.isDLC}
        <RecipesUsing {persona} />
    {/if}
</persona>
