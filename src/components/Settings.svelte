<script>
    import { tick } from "svelte";
    import { afterNavigate } from "$app/navigation";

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
    type="button"
    class="settings-button"
    aria-label="Settings"
    aria-haspopup="dialog"
    aria-controls="settings"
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

<settings
    bind:this={panel}
    id="settings"
    role="dialog"
    aria-labelledby="settings-heading"
    hidden={!isOpen}
>
    <settings-header>
        <h2 id="settings-heading">Settings</h2>
        <button bind:this={dismissButton} type="button" onclick={closeButton}>
            Close
        </button>
    </settings-header>
</settings>
