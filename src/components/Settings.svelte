<script>
    import { tick } from "svelte";
    import { afterNavigate } from "$app/navigation";

    import DLC from "@components/settings/DLC.svelte";
    import LastSaved from "@components/settings/LastSaved.svelte";
    import Spoilers from "@components/settings/Spoilers.svelte";
    import PlayerLevel from "@components/settings/PlayerLevel.svelte";
    import CitationsLink from "@components/settings/CitationsLink.svelte";
    import CompletedActivities from "@components/settings/CompletedActivities.svelte";

    let { game } = $props();

    let isOpen = $state(false);

    let dismissButton, settingsButton;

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
</script>

<svelte:document onkeydown={closeOnEscape} />

<button
    bind:this={settingsButton}
    class="settings"
    aria-label="Settings"
    aria-expanded={isOpen}
    onclick={toggle}
></button>

{#if isOpen}
    <overlay role="presentation" onclick={closeButton}></overlay>
{/if}

<settings
    role="dialog"
    aria-label="Settings"
    hidden={!isOpen}
>
    <heading>
        <h2>Settings</h2>
        <button bind:this={dismissButton} onclick={closeButton}>Close</button>
    </heading>

    <contents>
        <PlayerLevel settings={game.settings} />
        <CompletedActivities {game} />
        <Spoilers
            spoilers={game.settings.spoilers}
            hasSocialBond={game.socialBonds.length > 0}
            hasEveryDLC={game.hasEveryDLC}
        />
        <DLC allDLC={game.allDLC} ownedDLC={game.dlc} />

        <CitationsLink />
        <LastSaved {game} />
    </contents>
</settings>
