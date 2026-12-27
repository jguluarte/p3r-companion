<script>
    import { tick } from "svelte";
    import { afterNavigate } from "$app/navigation";

    import DLCPacks from "@components/settings/DLCPacks.svelte";
    import LastSaved from "@components/settings/LastSaved.svelte";
    import Spoilers from "@components/settings/Spoilers.svelte";
    import CitationsLink from "@components/settings/CitationsLink.svelte";
    import CompletedActivities from "@components/settings/CompletedActivities.svelte";

    let { game } = $props();

    let isOpen = $state(false);

    let panel, dismissButton, settingsButton;

    const close  = () => (isOpen = false);
    const toggle = $derived(isOpen ? closeButton : open);

    afterNavigate(close);

    async function open() {
        isOpen = true;

        await tick();
        dismissButton.focus({ preventScroll: true });
    }

    function closeButton() {
        close();
        settingsButton.focus({ preventScroll: true });
    }

    function closeOnEscape(event) {
        if (isOpen && event.key === "Escape") closeButton();
    }

    function closeOnClick({ target }) {
        const inPanel = panel.contains(target);
        const onButton = settingsButton.contains(target);

        if (isOpen && !inPanel && !onButton) close();
    }
</script>

<svelte:document
    onkeydown={closeOnEscape}
    onpointerdown={closeOnClick}
/>

<button
    bind:this={settingsButton}
    class="settings"
    aria-label="Settings"
    aria-expanded={isOpen}
    onclick={toggle}
></button>

{#if isOpen}
    <overlay></overlay>
{/if}

<settings
    bind:this={panel}
    role="dialog"
    aria-label="Settings"
    hidden={!isOpen}
>
    <heading>
        <h2>Settings</h2>
        <button bind:this={dismissButton} onclick={closeButton}>Close</button>
    </heading>

    <contents>
        <DLCPacks
            packs={game.dlcPacks}
            ownedDLC={game.dlc}
            settings={game.settings}
        />
        <CompletedActivities {game} />
        <Spoilers
            spoilers={game.settings.spoilers}
            hasSocialBond={game.socialBonds.length > 0}
        />

        <CitationsLink />
        <LastSaved {game} />
    </contents>
</settings>
