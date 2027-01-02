<script>
    import { untrack } from "svelte";
    import { MediaQuery } from "svelte/reactivity";

    import { page } from "$app/state";

    import { VERSION } from "@constants";
    import { widerThan } from "@js/widths.js";
    import { PersonaCopy } from "@js/persona/copy.svelte.js";
    import SmallScreenTitle from "@components/SmallScreenTitle.svelte";

    import Stats from "./Stats.svelte";
    import Moveset from "./Moveset.svelte";
    import Question from "./Question.svelte";
    import Fusions from "./fusions/Fusions.svelte";
    import * as editable from "./editable/index.js";
    import CompendiumCard from "./CompendiumCard.svelte";
    import Prerequisites from "./Prerequisites.svelte";
    import ElementalAffinities from "./ElementalAffinities.svelte";

    let { persona } = $props();

    const { game } = page.data;
    const { compendium, party } = game;

    const id = $props.id();

    function versionToOpen() {
        if (!compendium.has(persona)) return VERSION.DEFAULT;

        const isPartyDrafted = untrack(() => party.draftOf(persona));

        return isPartyDrafted ? VERSION.PARTY : VERSION.COMPENDIUM;
    }

    let version = $derived(versionToOpen());

    const isInParty = $derived(party.has(persona));
    const versions = $derived([
        VERSION.DEFAULT,
        VERSION.COMPENDIUM,
        ...(isInParty ? [VERSION.PARTY] : []),
    ]);

    const isDefaultShown = $derived(version === VERSION.DEFAULT);
    const isPartyShown = $derived(version === VERSION.PARTY);

    function showNextVersion() {
        const next = versions.indexOf(version) + 1;

        version = versions[next % versions.length];
    }

    const holder = $derived(isPartyShown ? party : compendium);
    const copy = $derived(holder.get(persona));
    const draft = $derived(holder.draftOf(persona));
    const isEditing = $derived(Boolean(draft));

    const shown = $derived(isDefaultShown ? persona : (draft ?? copy));

    const cardLayout = new MediaQuery(widerThan("--tablet-wide"));
    const useWideLayout = $derived(cardLayout.current);

    const isFusable = $derived(!persona.isDLC);

    let isFusionChosen = $state(false);

    const showBattle = () => isFusionChosen = false;
    const showFusion = () => isFusionChosen = true;

    function edit() {
        if (isDefaultShown) version = VERSION.COMPENDIUM;

        holder.startDraft(persona);
        showBattle();
    }

    const keepDraft = () => holder.keepDraft(persona, draft);
    const save = () => holder.saveDraft(persona);
    const cancel = () => holder.dropDraft(persona);

    function cancelOnEscape(event) {
        const isAsking = isAskingToLeave || isUnregistering;
        const isUnhandled = !event.defaultPrevented && !isAsking;

        if (isEditing && event.key === "Escape" && isUnhandled) cancel();
    }

    function joinParty() {
        const start = isDefaultShown ? PersonaCopy.fromDefault(persona) : copy;

        party.add(persona, start);

        if (!isEditing) version = VERSION.PARTY;
    }

    function leaveParty() {
        if (isPartyShown) version = VERSION.COMPENDIUM;

        party.remove(persona);
    }

    let isAskingToLeave = $state(false);

    function askToLeaveParty() {
        const inParty = party.draftOf(persona) ?? party.get(persona);

        const isDefault = inParty.matches(PersonaCopy.fromDefault(persona));
        const isRegistered = inParty.matches(compendium.get(persona));

        if (isDefault || isRegistered) leaveParty();
        else isAskingToLeave = true;
    }

    const toggleParty = $derived(isInParty ? askToLeaveParty : joinParty);

    let isUnregistering = $state(false);

    const askToUnregister = () => isUnregistering = true;

    const canUnregister = $derived(
        isEditing && !isPartyShown && compendium.canUnregister(persona),
    );
    const isEdited = $derived(
        !draft?.matches(PersonaCopy.fromDefault(persona)),
    );
    const unregisterText = $derived(
        isEdited
            ? `Un-register ${persona.name} and drop its edits?`
            : `Un-register ${persona.name}?`,
    );

    const unregister = () => compendium.unregister(persona);

    function closeQuestion() {
        isAskingToLeave = false;
        isUnregistering = false;
    }
</script>

<svelte:document onkeydown={cancelOnEscape} />

{#snippet controls()}
    {#if copy}
        <controls>
            {#if isEditing}
                <button
                    class="save"
                    aria-label="Save changes"
                    disabled={draft.hasTooManyMoves}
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
    {/if}
{/snippet}

{#snippet unregisterButton()}
    {#if canUnregister}
        <button class="unregister" onclick={askToUnregister}>
            Un-register
        </button>
    {/if}
{/snippet}

{#snippet stats(children)}
    {#if isEditing}
        <editable.Stats
            {persona}
            copy={draft}
            onchange={keepDraft}
            {children}
        />
    {:else}
        <Stats persona={shown} />
    {/if}
{/snippet}

<persona data-arcana={persona.arcana}>
    <identity>
        <header>
            <nameplate>
                <CompendiumCard
                    {persona}
                    {version}
                    canRegister
                    ontoggle={isEditing ? undefined : showNextVersion}
                />
                <SmallScreenTitle name={persona.name}>
                    {#snippet card()}
                        <CompendiumCard {persona} {version} />
                    {/snippet}
                </SmallScreenTitle>
            </nameplate>

            <profile>
                <arcana>{persona.arcana}</arcana>

                {#if !useWideLayout}
                    {@render controls()}
                {/if}

                {#if copy}
                    <button
                        class="party"
                        aria-label="In the party"
                        aria-pressed={isInParty}
                        onclick={toggleParty}
                    ></button>
                {/if}

                {#if isEditing}
                    <editable.Level {persona} {draft} onchange={keepDraft} />
                {:else}
                    <level>Level <value>{shown.level}</value></level>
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
                {@render controls()}

                <name>{version}</name>
                {@render unregisterButton()}
            </version>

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
                {@render stats(unregisterButton)}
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

{#if isAskingToLeave}
    <Question
        text="Remove from party?"
        answer="Remove"
        onanswer={leaveParty}
        onclose={closeQuestion}
    />
{/if}

{#if isUnregistering}
    <Question
        text={unregisterText}
        answer="Un-register"
        onanswer={unregister}
        onclose={closeQuestion}
    />
{/if}
