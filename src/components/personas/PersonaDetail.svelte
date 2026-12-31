<script>
    import { untrack } from "svelte";
    import { page } from "$app/state";
    import { MediaQuery } from "svelte/reactivity";
    import { beforeNavigate } from "$app/navigation";

    import { widerThan } from "@js/widths.js";
    import SmallScreenTitle from "@components/SmallScreenTitle.svelte";

    import Stats from "./Stats.svelte";
    import Moveset from "./Moveset.svelte";
    import CopyEditor from "./CopyEditor.svelte";
    import Fusions from "./fusions/Fusions.svelte";
    import CompendiumCard from "./CompendiumCard.svelte";
    import Prerequisites from "./Prerequisites.svelte";
    import ElementalAffinities from "./ElementalAffinities.svelte";

    let { persona, isEditing = $bindable(false) } = $props();

    const { game } = page.data;
    const { compendium } = game;

    const id = $props.id();

    const copy = $derived(compendium.get(persona));
    let isDefaultShown = $derived(!copy);
    const version = $derived(isDefaultShown ? persona : copy);

    const toggleVersion = () => isDefaultShown = !isDefaultShown;

    // Untracked, so a change to the compendium doesn't replace a draft
    const draftOf = (persona) => untrack(() => compendium.get(persona));

    const editedPersona = $derived(isEditing ? persona : undefined);
    const draft = $derived(editedPersona && draftOf(editedPersona));

    const startEditing = () => isEditing = true;
    const stopEditing = () => isEditing = false;
    const saveDraft = () => compendium.register(persona, draft);

    beforeNavigate(stopEditing);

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
            <nameplate>
                <CompendiumCard
                    {persona}
                    {isDefaultShown}
                    canRegister
                    ontoggle={toggleVersion}
                />
                <SmallScreenTitle name={persona.name}>
                    {#snippet card()}
                        <CompendiumCard {persona} {isDefaultShown} />
                    {/snippet}
                </SmallScreenTitle>

                {#if version === copy}
                    <button onclick={startEditing}>Edit</button>
                {/if}
            </nameplate>

            <profile>
                <arcana>{persona.arcana}</arcana>
                <level>Level <value>{version.level}</value></level>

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
            {#if !useWideLayout}
                <Stats persona={version} />
            {/if}

            <title>Affinities</title>
            <ElementalAffinities {persona} />

            <Moveset {persona} moves={version.moves} />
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

{#if draft}
    <CopyEditor
        {persona}
        copy={draft}
        title="Registered copy"
        onsave={saveDraft}
        onclose={stopEditing}
    />
{/if}
