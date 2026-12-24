<script>
    import Stats from "./Stats.svelte";
    import Moveset from "./Moveset.svelte";
    import FusionRecipes from "./FusionRecipes.svelte";
    import ElementalAffinities from "./ElementalAffinities.svelte";

    let { persona } = $props();

    const id = $props.id();

    const isFusable = $derived(!persona.isDLC);

    let isFusionChosen = $state(false);

    const showBattle = () => isFusionChosen = false;
    const showFusion = () => isFusionChosen = true;
</script>

<persona data-arcana={persona.arcana.name}>
    <header>
        <name>{persona.name}</name>
        <arcana>{persona.arcana.name}</arcana>
        <level>Lvl <value>{persona.level}</value></level>

        {#if persona.heartItem}
            <heart-item>
                <title>Heart item</title>
                <item>{persona.heartItem}</item>
            </heart-item>
        {/if}

        {#if isFusable}
            <tablist role="tablist">
                <button
                    id="{id}-battle"
                    role="tab"
                    aria-selected={!isFusionChosen}
                    onclick={showBattle}
                >
                    Battle
                </button>

                <button
                    id="{id}-fusion"
                    role="tab"
                    aria-selected={isFusionChosen}
                    onclick={showFusion}
                >
                    Fusion
                </button>
            </tablist>
        {/if}
    </header>

    {#key persona}
        <battle
            role={isFusable ? "tabpanel" : undefined}
            aria-labelledby={isFusable ? `${id}-battle` : undefined}
            hidden={isFusionChosen}
        >
            <ElementalAffinities {persona} />

            <Stats {persona} />

            <Moveset {persona} />
        </battle>
    {/key}

    {#if isFusable}
        <FusionRecipes
            {persona}
            role="tabpanel"
            aria-labelledby="{id}-fusion"
            hidden={!isFusionChosen}
        />
    {/if}
</persona>
