<script>
    import { untrack } from "svelte";
    import { page } from "$app/state";
    import { MediaQuery } from "svelte/reactivity";
    import { beforeNavigate } from "$app/navigation";

    import { widerThan } from "@js/widths.js";
    import SmallScreenTitle from "@components/SmallScreenTitle.svelte";

    import Stats from "./Stats.svelte";
    import Moveset from "./Moveset.svelte";
    import EditPad from "./edit/EditPad.svelte";
    import Fusions from "./fusions/Fusions.svelte";
    import CompendiumCard from "./CompendiumCard.svelte";
    import Prerequisites from "./Prerequisites.svelte";
    import { EditMode } from "./edit/edit-mode.svelte.js";
    import ElementalAffinities from "./ElementalAffinities.svelte";

    let { persona, editing = $bindable(false) } = $props();

    const { game } = page.data;
    const { compendium } = game;

    const id = $props.id();

    const saveCopy = () => compendium.register(persona, editMode.copy);

    const createEditMode = () =>
        new EditMode(persona, compendium.get(persona), saveCopy);

    // Tracking the compendium would start edit mode over on every save
    const editMode = $derived(editing ? untrack(createEditMode) : undefined);

    const copy = $derived(editMode?.copy ?? compendium.get(persona));
    let isDefaultShown = $derived(!copy);
    const version = $derived(isDefaultShown ? persona : copy);

    const canEdit = $derived(version === copy && !editMode);

    const toggleVersion = () => isDefaultShown = !isDefaultShown;

    const cardLayout = new MediaQuery(widerThan("--tablet-wide"));
    const useWideLayout = $derived(cardLayout.current);

    const isFusable = $derived(!persona.isDLC);

    let isFusionChosen = $state(false);

    const showBattle = () => isFusionChosen = false;
    const showFusion = () => isFusionChosen = true;

    const startEditing = () => editing = true;
    const stopEditing = () => editing = false;

    $effect(() => {
        if (editing) showBattle();
    });

    beforeNavigate(stopEditing);
</script>

<persona data-arcana={persona.arcana} class={[editMode && "editing"]}>
    <identity>
        <header>
            <nameplate>
                <CompendiumCard
                    {persona}
                    {isDefaultShown}
                    canRegister
                    ontoggle={editMode ? undefined : toggleVersion}
                />
                <SmallScreenTitle name={persona.name}>
                    {#snippet card()}
                        <CompendiumCard {persona} {isDefaultShown} />
                    {/snippet}
                </SmallScreenTitle>
            </nameplate>

            <profile>
                <arcana>{persona.arcana}</arcana>
                <level {@attach editMode?.level.listen}>
                    Level <value>{version.level}</value>
                </level>

                {#if persona.heartItem}
                    <heart-item>
                        <title>Heart item</title>
                        <item>{persona.heartItem}</item>
                    </heart-item>
                {/if}

                {#if canEdit}
                    <button onclick={startEditing}>Edit</button>
                {/if}
            </profile>
        </header>

        {#if useWideLayout}
            <Stats persona={version} steps={editMode?.stats} />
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
                <Stats persona={version} steps={editMode?.stats} />
            {/if}

            <title>Affinities</title>
            <ElementalAffinities {persona} />

            <Moveset
                {persona}
                moves={version.moves}
                slots={editMode?.slots}
            />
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

    {#if editMode}
        <EditPad {editMode} ondone={stopEditing} />
    {/if}
</persona>
