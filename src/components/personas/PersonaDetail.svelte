<script>
    import { page } from "$app/state";

    import Stats from "./Stats.svelte";
    import Moveset from "./Moveset.svelte";
    import Fusions from "./fusions/Fusions.svelte";
    import Prerequisites from "./Prerequisites.svelte";
    import ElementalAffinities from "./ElementalAffinities.svelte";

    let { persona } = $props();

    const { game } = page.data;

    const id = $props.id();

    const isFusable = $derived(!persona.isDLC);
    const isRegistered = $derived(game.compendium.has(persona));

    let isFusionChosen = $state(false);

    const showBattle = () => isFusionChosen = false;
    const showFusion = () => isFusionChosen = true;
</script>

<persona data-arcana={persona.arcana} data-registered={isRegistered}>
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

        <registration>
            {isRegistered ? "Registered" : "Not registered"}
        </registration>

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
            <title>Affinities</title>
            <ElementalAffinities {persona} />

            <Stats {persona} />

            <Moveset {persona} />
        </battle>
    {/key}

    {#if isFusable}
        {#if game.hasMetPrerequisites(persona)}
            <Fusions
                {persona}
                role="tabpanel"
                aria-labelledby="{id}-fusion"
                hidden={!isFusionChosen}
            />
        {:else}
            <Prerequisites
                {persona}
                role="tabpanel"
                aria-labelledby="{id}-fusion"
                hidden={!isFusionChosen}
            />
        {/if}
    {/if}
</persona>
