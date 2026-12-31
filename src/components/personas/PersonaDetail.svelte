<script>
    import { page } from "$app/state";
    import { MediaQuery } from "svelte/reactivity";

    import { widerThan } from "@js/widths.js";
    import SmallScreenTitle from "@components/SmallScreenTitle.svelte";

    import Stats from "./Stats.svelte";
    import Carried from "./Carried.svelte";
    import Moveset from "./Moveset.svelte";
    import Fusions from "./fusions/Fusions.svelte";
    import CarryPersona from "./CarryPersona.svelte";
    import CompendiumCard from "./CompendiumCard.svelte";
    import Prerequisites from "./Prerequisites.svelte";
    import { carried, registered } from "./copy.svelte.js";
    import ElementalAffinities from "./ElementalAffinities.svelte";

    let { persona } = $props();

    const { game } = page.data;

    const id = $props.id();

    const cardLayout = new MediaQuery(widerThan("--tablet-wide"));
    const useWideLayout = $derived(cardLayout.current);

    const isFusable = $derived(!persona.isDLC);

    let isDefaultChosen = $state(false);

    const isRegistered = $derived(game.compendium.has(persona));
    const isCopyShown = $derived(isRegistered && !isDefaultChosen);
    const version = $derived(isCopyShown ? registered.get(persona) : persona);

    const carriedCopy = $derived(carried.get(persona));

    let isFusionChosen = $state(false);

    const showBattle = () => isFusionChosen = false;
    const showFusion = () => isFusionChosen = true;
</script>

<persona data-arcana={persona.arcana}>
    <identity>
        <header>
            <nameplate>
                <CompendiumCard
                    {persona}
                    canRegister
                    canShowDefault
                    bind:isDefaultChosen
                />
                <SmallScreenTitle name={persona.name}>
                    {#snippet card()}
                        <CompendiumCard {persona} {isDefaultChosen} />
                    {/snippet}
                </SmallScreenTitle>
            </nameplate>

            <profile>
                <arcana>{persona.arcana}</arcana>
                <level>Level <value>{version.level}</value></level>

                {#if isRegistered}
                    <version>{isCopyShown ? "registered" : "default"}</version>
                {/if}

                {#if persona.heartItem}
                    <heart-item>
                        <title>Heart item</title>
                        <item>{persona.heartItem}</item>
                    </heart-item>
                {/if}
            </profile>
        </header>

        {#if useWideLayout}
            <Stats persona={version} />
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
            {#if carriedCopy}
                <Carried copies={[carriedCopy]} />
            {:else}
                <CarryPersona {persona} />
            {/if}

            {#if !useWideLayout}
                <Stats persona={version} />
            {/if}

            <title>Affinities</title>
            <ElementalAffinities {persona} />

            <Moveset persona={version} />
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
