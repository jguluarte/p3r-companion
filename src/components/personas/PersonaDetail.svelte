<script>
    import { page } from "$app/state";
    import { MediaQuery, SvelteSet } from "svelte/reactivity";

    import { widerThan } from "@js/widths.js";
    import SmallScreenTitle from "@components/SmallScreenTitle.svelte";

    import Stats from "./Stats.svelte";
    import Moveset from "./Moveset.svelte";
    import Fusions from "./fusions/Fusions.svelte";
    import * as editable from "./editable/index.js";
    import CompendiumCard from "./CompendiumCard.svelte";
    import Prerequisites from "./Prerequisites.svelte";
    import ElementalAffinities from "./ElementalAffinities.svelte";

    let { persona } = $props();

    const { game } = page.data;
    const { compendium } = game;

    const id = $props.id();

    const copy = $derived(compendium.get(persona));
    const draft = $derived(compendium.draftOf(persona));
    const isEditing = $derived(Boolean(draft));

    let isDefaultShown = $derived(!copy);
    const version = $derived(isDefaultShown ? persona : (draft ?? copy));

    const toggleVersion = () => isDefaultShown = !isDefaultShown;
    const showRegistered = () => isDefaultShown = false;

    const cardLayout = new MediaQuery(widerThan("--tablet-wide"));
    const useWideLayout = $derived(cardLayout.current);

    const isFusable = $derived(!persona.isDLC);

    let isFusionChosen = $state(false);

    const showBattle = () => isFusionChosen = false;
    const showFusion = () => isFusionChosen = true;

    function edit() {
        compendium.startDraft(persona);
        showRegistered();
        showBattle();
    }

    const keepDraft = () => compendium.keepDraft(persona, draft);
    const save = () => compendium.saveDraft(persona);
    const cancel = () => compendium.dropDraft(persona);

    function cancelOnEscape(event) {
        const isUnhandled = !event.defaultPrevented;

        if (isEditing && event.key === "Escape" && isUnhandled) cancel();
    }

    const party = new SvelteSet();
    const isInParty = $derived(party.has(persona));

    const joinParty = () => party.add(persona);
    const leaveParty = () => party.delete(persona);
    const toggleParty = $derived(isInParty ? leaveParty : joinParty);
</script>

<svelte:document onkeydown={cancelOnEscape} />

{#snippet stats()}
    {#if isEditing}
        <editable.Stats {persona} copy={draft} onchange={keepDraft} />
    {:else}
        <Stats persona={version} />
    {/if}
{/snippet}

<persona data-arcana={persona.arcana}>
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

                {#if copy}
                    <controls>
                        {#if isEditing}
                            <button
                                class="save"
                                aria-label="Save changes"
                                onclick={save}
                            ></button>

                            <button
                                class="cancel"
                                aria-label="Cancel changes"
                                onclick={cancel}
                            ></button>
                        {:else}
                            <button
                                class="edit"
                                aria-label="Edit"
                                onclick={edit}
                            ></button>
                        {/if}
                    </controls>

                    <button
                        class="party"
                        aria-label="In the party"
                        aria-pressed={isInParty}
                        onclick={toggleParty}
                    ></button>
                {/if}

                {#if isEditing}
                    <editable.Level
                        {persona}
                        copy={draft}
                        onchange={keepDraft}
                    />
                {:else}
                    <level>Level <value>{version.level}</value></level>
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
                <editable.Moveset
                    {persona}
                    copy={draft}
                    registered={copy}
                    onchange={keepDraft}
                />
            {:else if isDefaultShown}
                <Moveset {persona} />
            {:else}
                <Moveset {persona} {copy} registered={copy} />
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
