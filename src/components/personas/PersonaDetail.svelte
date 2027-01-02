<script>
    import { page } from "$app/state";
    import { MediaQuery } from "svelte/reactivity";
    import { beforeNavigate } from "$app/navigation";

    import { MAX_LEVEL } from "@constants";
    import { widerThan } from "@js/widths.js";
    import Stepper from "@components/Stepper.svelte";
    import { PersonaCopy } from "@js/persona/copy.svelte.js";
    import Confirmation from "@components/Confirmation.svelte";
    import SmallScreenTitle from "@components/SmallScreenTitle.svelte";

    import Stats from "./Stats.svelte";
    import Moveset from "./Moveset.svelte";
    import Fusions from "./fusions/Fusions.svelte";
    import CompendiumCard from "./CompendiumCard.svelte";
    import ElementalAffinities from "./ElementalAffinities.svelte";

    let { persona } = $props();

    const { game } = page.data;
    const { compendium } = game;

    const id = $props.id();

    const copy = $derived(compendium.get(persona));
    const level = $derived((copy ?? persona).level);

    let draft = $state(null);

    const edit = () => draft = new PersonaCopy(copy);
    const cancel = () => draft = null;

    beforeNavigate(cancel);

    function save() {
        compendium.update(persona, draft);
        draft = null;
    }

    let isUnregistering = $state(false);

    const askToUnregister = () => isUnregistering = true;
    const closePopup = () => isUnregistering = false;

    const isEdited = $derived(!draft?.matches(persona));
    const unregisterPrompt = $derived(
        isEdited
            ? `Un-register ${persona.name} and drop its edits?`
            : `Un-register ${persona.name}?`,
    );

    function unregister() {
        compendium.unregister(persona);
        cancel();
    }

    function cancelOnEscape({ key, target }) {
        if (key !== "Escape") return;

        const isInIdentity = target.closest("identity");
        const isInBattle = target.closest("battle");
        const isPageFocused = target.matches("body, main");

        if (isInIdentity || isInBattle || isPageFocused) cancel();
    }

    const cardLayout = new MediaQuery(widerThan("--tablet-wide"));
    const useWideLayout = $derived(cardLayout.current);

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

{#snippet unregisterButton()}
    {#if draft && game.canUnregister(persona)}
        <button class="unregister" onclick={askToUnregister}>
            Un-register
        </button>
    {/if}
{/snippet}

<persona data-arcana={persona.arcana}>
    <identity>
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

                <level>
                    Level

                    {#if draft}
                        <Stepper
                            label="{persona.name}'s level"
                            min={persona.level}
                            max={MAX_LEVEL}
                            bind:value={draft.level}
                        />
                    {:else}
                        <value>{level}</value>
                    {/if}
                </level>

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
                <name>{copy ? "Compendium" : "Default"}</name>
                {@render unregisterButton()}
            </version>

            <Stats {persona} {copy} {draft} />
        {/if}
    </identity>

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

    {#key persona}
        <battle
            role="tabpanel"
            aria-labelledby="{id}-battle"
            hidden={isFusionChosen}
        >
            {#if !useWideLayout}
                <Stats {persona} {copy} {draft}>
                    {@render unregisterButton()}
                </Stats>
            {/if}

            <title>Affinities</title>
            <ElementalAffinities {persona} />

            <Moveset {persona} />
        </battle>
    {/key}

    <Fusions
        {persona}
        role="tabpanel"
        aria-labelledby="{id}-fusion"
        hidden={!isFusionChosen}
    />
</persona>

{#if isUnregistering}
    <Confirmation
        prompt={unregisterPrompt}
        answer="Un-register"
        onanswer={unregister}
        onclose={closePopup}
    />
{/if}
