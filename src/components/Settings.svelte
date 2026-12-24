<script>
    import { tick } from "svelte";
    import { afterNavigate } from "$app/navigation";

    import SaveConflict from "@components/SaveConflict.svelte";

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

    // Temporary, until the published page can reach a real save conflict
    let previewConflict = $state(null);

    function previewSavePick() {
        const anHourAgo = new Date(Date.now() - 60 * 60 * 1000);

        previewConflict = {
            deviceSave: { last_modified: new Date().toISOString() },
            accountSave: { last_modified: anHourAgo.toISOString() },
        };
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
>
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <g stroke="currentColor" stroke-width="2" fill="none">
            <path d="M4 7h9M17 7h3M4 17h3M11 17h9" stroke-linecap="round" />
            <circle cx="15" cy="7" r="2.2" />
            <circle cx="9" cy="17" r="2.2" />
        </g>
    </svg>
</button>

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

    <button onclick={previewSavePick}>Preview the save pick</button>
</settings>

{#if previewConflict}
    <SaveConflict
        conflict={previewConflict}
        load={() => previewConflict = null}
    />
{/if}
