<script>
    import { page } from "$app/state";
    import { MediaQuery } from "svelte/reactivity";

    import { widerThan } from "@js/widths.js";
    import SmallScreenTitle from "@components/SmallScreenTitle.svelte";

    import Stats from "./Stats.svelte";
    import Moveset from "./Moveset.svelte";
    import Fusions from "./fusions/Fusions.svelte";
    import EditableLevel from "./EditableLevel.svelte";
    import CompendiumCard from "./CompendiumCard.svelte";
    import Prerequisites from "./Prerequisites.svelte";
    import ElementalAffinities from "./ElementalAffinities.svelte";

    let { persona } = $props();

    const { game } = page.data;
    const { compendium } = game;

    const id = $props.id();

    const copy = $derived(compendium.get(persona));
    const draft = $derived(compendium.getDraft(persona));
    const level = $derived((copy ?? persona).level);

    const edit = () => compendium.startDraft(persona);
    const save = () => compendium.saveDraft(persona);
    const cancel = () => compendium.dropDraft(persona);

    let identity;

    function cancelOnEscape({ key, target }) {
        const isInIdentity = identity.contains(target);
        const isPageFocused = target.matches("body, main");

        if (key === "Escape" && (isInIdentity || isPageFocused)) cancel();
    }

    const cardLayout = new MediaQuery(widerThan("--tablet-wide"));
    const useWideLayout = $derived(cardLayout.current);

    const isFusable = $derived(!persona.isDLC);

    let isFusionChosen = $state(false);

    const showBattle = () => isFusionChosen = false;
    const showFusion = () => isFusionChosen = true;
</script>

<svelte:document onkeydown={cancelOnEscape} />

{#snippet controls()}
    {#if copy}
        <controls>
            {#if draft}
                <button class="save" aria-label="Save" onclick={save}></button>
                <button
                    class="cancel"
                    aria-label="Cancel"
                    onclick={cancel}
                ></button>
            {:else}
                <button class="edit" aria-label="Edit" onclick={edit}></button>
            {/if}
        </controls>
    {/if}
{/snippet}

<persona data-arcana={persona.arcana}>
    <identity bind:this={identity}>
        <header>
            <nameplate>
                <CompendiumCard {persona} canRegister />
                <SmallScreenTitle name={persona.name}>
                    {#snippet card()}
                        <CompendiumCard {persona} />
                    {/snippet}
                </SmallScreenTitle>
            </nameplate>

            <profile>
                <arcana>{persona.arcana}</arcana>

                {#if !useWideLayout}
                    {@render controls()}
                {/if}

                {#if draft}
                    <EditableLevel {persona} {draft} />
                {:else}
                    <level>Level <value>{level}</value></level>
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
            <version>
                <name>{copy ? "Compendium" : "Default"}</name>
                {@render controls()}
            </version>

            <Stats {persona} />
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
</persona>
