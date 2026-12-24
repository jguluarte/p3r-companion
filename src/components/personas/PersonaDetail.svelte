<script>
    import Stats from "./Stats.svelte";
    import NormalRecipes from "./NormalRecipes.svelte";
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

    {#if !persona.isSpecialFusion && !persona.isDLC}
        <NormalRecipes {persona} />
    {/if}
</persona>
