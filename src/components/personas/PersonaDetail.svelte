<script>
    import { page } from "$app/state";
    import { MediaQuery } from "svelte/reactivity";

    import { widerThan } from "@js/widths.js";
    import SmallScreenTitle from "@components/SmallScreenTitle.svelte";

    import Level from "./Level.svelte";
    import Stats from "./Stats.svelte";
    import Moveset from "./Moveset.svelte";
    import Showing from "./Showing.svelte";
    import Fusions from "./fusions/Fusions.svelte";
    import CarriedMark from "./CarriedMark.svelte";
    import { Versions } from "./versions.svelte.js";
    import CompendiumCard from "./CompendiumCard.svelte";
    import Prerequisites from "./Prerequisites.svelte";
    import ElementalAffinities from "./ElementalAffinities.svelte";

    let { persona } = $props();

    const { game, copies } = page.data;

    const id = $props.id();

    // Handed the same Persona again, the page keeps what he has entered
    const opened = $derived(persona);

    const versions = $derived(new Versions(opened, game.compendium, copies));
    const copy = $derived(versions.copy);

    const cardLayout = new MediaQuery(widerThan("--tablet-wide"));
    const useWideLayout = $derived(cardLayout.current);

    const isFusable = $derived(!persona.isDLC);

    let isFusionChosen = $state(false);

    const showBattle = () => isFusionChosen = false;
    const showFusion = () => isFusionChosen = true;
</script>

<persona data-arcana={persona.arcana} ontouchstart={() => {}}>
    <identity>
        <header>
            <nameplate>
                <CompendiumCard {persona} canRegister {versions} />
                <SmallScreenTitle name={persona.name}>
                    {#snippet card()}
                        <CompendiumCard {persona} />
                    {/snippet}
                </SmallScreenTitle>
                <CarriedMark {versions} />
            </nameplate>

            <profile>
                <arcana>{persona.arcana}</arcana>
                <Showing {versions} />
                <Level {persona} {copy} />

                {#if persona.heartItem}
                    <heart-item>
                        <title>Heart item</title>
                        <item>{persona.heartItem}</item>
                    </heart-item>
                {/if}
            </profile>
        </header>

        {#if useWideLayout}
            <Stats {persona} {copy} />
        {/if}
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
            {#if !useWideLayout}
                <Stats {persona} {copy} />
            {/if}

            <title>Affinities</title>
            <ElementalAffinities {persona} />

            <Moveset {persona} {copy} />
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
