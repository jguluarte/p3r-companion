<script>
    import { page } from "$app/state";

    import Stats from "./Stats.svelte";
    import Moveset from "./Moveset.svelte";
    import Fusions from "./fusions/Fusions.svelte";
    import ElementalAffinities from "./ElementalAffinities.svelte";

    let { persona } = $props();

    const { compendium } = page.data.game;

    const id = $props.id();

    const isFusable = $derived(!persona.isDLC);
    const isRegistered = $derived(compendium.has(persona));

    let isFusionChosen = $state(false);

    const showBattle = () => isFusionChosen = false;
    const showFusion = () => isFusionChosen = true;
</script>

<persona data-arcana={persona.arcana}>
    <header>
        <name>{persona.name}</name>
        <arcana>{persona.arcana}</arcana>
        <level>Lvl <value>{persona.level}</value></level>

        {#if persona.heartItem}
            <heart-item>
                <title>Heart item</title>
                <item>{persona.heartItem}</item>
            </heart-item>
        {/if}

        {#if isRegistered}
            <registered>Registered</registered>
        {/if}
    </header>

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

    {#key persona}
        <battle
            role={isFusable ? "tabpanel" : undefined}
            aria-labelledby={isFusable ? `${id}-battle` : undefined}
            hidden={isFusionChosen}
        >
            <title>Affinities</title>
            <ElementalAffinities {persona} />

            <Stats {persona} />

            <Moveset {persona} />
        </battle>
    {/key}

    {#if isFusable}
        <Fusions
            {persona}
            role="tabpanel"
            aria-labelledby="{id}-fusion"
            hidden={!isFusionChosen}
        />
    {/if}
</persona>
