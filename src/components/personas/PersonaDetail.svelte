<script>
    import { getContext } from "svelte";
    import { page } from "$app/state";

    import { NameInHeader } from "@components/name-in-header.svelte.js";

    import Stats from "./Stats.svelte";
    import Moveset from "./Moveset.svelte";
    import Fusions from "./fusions/Fusions.svelte";
    import CompendiumCard from "./CompendiumCard.svelte";
    import Prerequisites from "./Prerequisites.svelte";
    import ElementalAffinities from "./ElementalAffinities.svelte";

    let { persona } = $props();

    const { game } = page.data;

    const nameInHeader = getContext(NameInHeader.key);

    const id = $props.id();

    const isRegistered = $derived(game.compendium.has(persona));
    const isFusable = $derived(!persona.isDLC);

    let isFusionChosen = $state(false);

    const showBattle = () => isFusionChosen = false;
    const showFusion = () => isFusionChosen = true;
</script>

<persona data-arcana={persona.arcana}>
    <identity>
        <header>
            <index aria-hidden="true"></index>
            <name {@attach nameInHeader.whenOutOfView(persona.name)}>
                {persona.name}
            </name>

            <facts>
                <arcana>{persona.arcana}</arcana>
                <level>Level <value>{persona.level}</value></level>

                {#if persona.heartItem}
                    <heart-item>
                        <title>Heart item</title>
                        <item>{persona.heartItem}</item>
                    </heart-item>
                {/if}

                <registered>
                    <CompendiumCard {persona} aria-hidden="true" />
                    {isRegistered ? "Registered" : "Not registered"}
                </registered>
            </facts>
        </header>

        <Stats {persona} />
    </identity>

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
