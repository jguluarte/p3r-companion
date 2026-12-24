<script>
    import Stats from "./Stats.svelte";
    import Moveset from "./Moveset.svelte";
    import Recipes from "./Recipes.svelte";
    import RecipesUsing from "./RecipesUsing.svelte";
    import ElementalAffinities from "./ElementalAffinities.svelte";

    let { persona } = $props();

    const id = $props.id();

    let isFusionShown = $state(false);

    const showBattle = () => isFusionShown = false;
    const showFusion = () => isFusionShown = true;
</script>

<persona data-arcana={persona.arcana.name}>
    <header>
        <name>{persona.name}</name>
        <arcana>{persona.arcana.name}</arcana>
        <level>Lvl <value>{persona.level}</value></level>

        {#if !persona.isDLC}
            <tablist role="tablist">
                <button
                    id="{id}-battle"
                    role="tab"
                    aria-selected={!isFusionShown}
                    onclick={showBattle}
                >
                    Battle
                </button>

                <button
                    id="{id}-fusion"
                    role="tab"
                    aria-selected={isFusionShown}
                    onclick={showFusion}
                >
                    Fusion
                </button>
            </tablist>
        {/if}
    </header>

    <battle
        role="tabpanel"
        aria-labelledby="{id}-battle"
        hidden={isFusionShown}
    >
        <ElementalAffinities {persona} />

        <Stats {persona} />

        <Moveset {persona} />
    </battle>

    {#if !persona.isDLC}
        <lineage
            role="tabpanel"
            aria-labelledby="{id}-fusion"
            hidden={!isFusionShown}
        >
            {#if !persona.isSpecialFusion}
                <Recipes {persona} />
            {/if}

            <RecipesUsing {persona} />
        </lineage>
    {/if}
</persona>
