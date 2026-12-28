<script>
    import { page } from "$app/state";
    import { MediaQuery } from "svelte/reactivity";

    import { widerThan } from "@js/widths.js";
    import SmallScreenTitle from "@components/SmallScreenTitle.svelte";

    import Stats from "./Stats.svelte";
    import Moveset from "./Moveset.svelte";
    import Fusions from "./fusions/Fusions.svelte";
    import CompendiumCard from "./CompendiumCard.svelte";
    import Prerequisites from "./Prerequisites.svelte";
    import ElementalAffinities from "./ElementalAffinities.svelte";

    let { persona } = $props();

    const { game } = page.data;

    const id = $props.id();

    const cardLayout = new MediaQuery(widerThan("--tablet-wide"));
    const useWideLayout = $derived(cardLayout.current);

    const isFusable = $derived(!persona.isDLC);

    let isFusionChosen = $state(false);

    const showBattle = () => isFusionChosen = false;
    const showFusion = () => isFusionChosen = true;
</script>

<persona data-arcana={persona.arcana}>
    <identity>
        <header>
            <index aria-hidden="true"></index>
            <nameplate>
                <CompendiumCard {persona} />
                <SmallScreenTitle name={persona.name}>
                    {#snippet card()}
                        <CompendiumCard {persona} />
                    {/snippet}
                </SmallScreenTitle>
            </nameplate>

            <profile>
                <arcana>{persona.arcana}</arcana>
                <level>Level <value>{persona.level}</value></level>

                {#if persona.heartItem}
                    <heart-item>
                        <title>Heart item</title>
                        <item>{persona.heartItem}</item>
                    </heart-item>
                {/if}
            </profile>
        </header>

        {#if useWideLayout}
            <Stats {persona} />
        {/if}
    </identity>

    <sheet>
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
                {#if !useWideLayout}
                    <Stats {persona} />
                {/if}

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
    </sheet>
</persona>
