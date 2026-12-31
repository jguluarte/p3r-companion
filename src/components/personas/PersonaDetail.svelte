<script>
    import { page } from "$app/state";
    import { MediaQuery } from "svelte/reactivity";

    import { widerThan } from "@js/widths.js";
    import SmallScreenTitle from "@components/SmallScreenTitle.svelte";

    import Stats from "./Stats.svelte";
    import Moveset from "./Moveset.svelte";
    import Fusions from "./fusions/Fusions.svelte";
    import * as editable from "./editable/index.js";
    import CompendiumCard from "./CompendiumCard.svelte";
    import Prerequisites from "./Prerequisites.svelte";
    import ElementalAffinities from "./ElementalAffinities.svelte";

    let { persona, editedPersona = $bindable() } = $props();

    const { game } = page.data;
    const { compendium } = game;

    const id = $props.id();

    const isEditing = $derived(editedPersona === persona);

    const copy = $derived(compendium.get(persona));
    let isDefaultShown = $derived(!isEditing && !copy);
    const version = $derived(isDefaultShown ? persona : copy);

    const toggleVersion = () => isDefaultShown = !isDefaultShown;

    const cardLayout = new MediaQuery(widerThan("--tablet-wide"));
    const useWideLayout = $derived(cardLayout.current);

    const isFusable = $derived(!persona.isDLC);

    let isFusionChosen = $state(false);

    const showBattle = () => isFusionChosen = false;
    const showFusion = () => isFusionChosen = true;

    function edit() {
        editedPersona = persona;
        showBattle();
    }

    const finishEditing = () => editedPersona = undefined;
    const toggleEditing = $derived(isEditing ? finishEditing : edit);

    const save = () => compendium.register(persona, copy);
</script>

{#snippet stats()}
    {#if isEditing}
        <editable.Stats {persona} {copy} onchange={save} />
    {:else}
        <Stats persona={version} />
    {/if}
{/snippet}

<persona data-arcana={persona.arcana} class={[isEditing && "editing"]}>
    <identity>
        <header>
            <nameplate>
                <CompendiumCard
                    {persona}
                    {isDefaultShown}
                    canRegister
                    ontoggle={isEditing ? undefined : toggleVersion}
                />
                <SmallScreenTitle name={persona.name}>
                    {#snippet card()}
                        <CompendiumCard {persona} {isDefaultShown} />
                    {/snippet}
                </SmallScreenTitle>
            </nameplate>

            <profile>
                <arcana>{persona.arcana}</arcana>

                {#if isEditing}
                    <editable.Level {persona} {copy} onchange={save} />
                {:else}
                    <level>Level <value>{version.level}</value></level>
                {/if}

                {#if persona.heartItem}
                    <heart-item>
                        <title>Heart item</title>
                        <item>{persona.heartItem}</item>
                    </heart-item>
                {/if}

                {#if !isDefaultShown}
                    <button aria-pressed={isEditing} onclick={toggleEditing}>
                        {isEditing ? "Done" : "Edit"}
                    </button>
                {/if}
            </profile>
        </header>

        {#if useWideLayout}
            {@render stats()}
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
                {@render stats()}
            {/if}

            <title>Affinities</title>
            <ElementalAffinities {persona} />

            {#if isEditing}
                <editable.Moveset {persona} {copy} onchange={save} />
            {:else}
                <Moveset {persona} moves={version.moves} />
            {/if}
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
