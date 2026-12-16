<script>
    import { tick } from "svelte";

    let isOpen = $state(false);

    let button;
    let panel;
    let closeButton;

    async function open() {
        isOpen = true;

        await tick();
        closeButton.focus({ preventScroll: true });
    }

    function close() {
        isOpen = false;
    }

    function toggle() {
        if (isOpen) closeToButton();

        else open();
    }

    function closeToButton() {
        close();
        button.focus({ preventScroll: true });
    }

    function closeOnEscape(event) {
        if (isOpen && event.key === "Escape") closeToButton();
    }

    function closeOnPressOutside({ target }) {
        const isInside = panel.contains(target) || button.contains(target);

        if (isOpen && !isInside) close();
    }
</script>

<svelte:document
    onkeydown={closeOnEscape}
    onpointerdown={closeOnPressOutside}
/>
<svelte:window onhashchange={close} />

<button
    bind:this={button}
    type="button"
    class="toggle"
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

<div
    bind:this={panel}
    id="settings"
    class="panel"
    role="dialog"
    aria-labelledby="settings-heading"
    hidden={!isOpen}
>
    <div class="heading">
        <h2 id="settings-heading">Settings</h2>
        <button bind:this={closeButton} type="button" onclick={closeToButton}>
            Close
        </button>
    </div>
</div>

<style>
    .toggle {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: var(--bar-button-size);
        min-height: var(--bar-button-size);
        padding: 0;
        background: var(--background);
    }

    .toggle[aria-expanded="true"] {
        border-color: var(--accent);
    }

    .panel {
        position: absolute;
        z-index: 1;
        top: calc(100% + 6px);
        left: 8px;
        width: min(440px, calc(100vw - 16px));
        overflow: auto;
        overscroll-behavior: contain;
        padding: 0 16px 14px;

        background: var(--surface);
        border: 1px solid var(--line);
        border-radius: 14px;
        box-shadow: 0 16px 40px #0009;
    }

    .heading {
        position: sticky;
        top: 0;
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 8px 0 4px;
        margin-bottom: 4px;

        background: var(--surface);
        border-bottom: 1px solid var(--line);
    }

    h2 {
        margin: 0;
        font-size: 20px;
    }

    @media (max-width: 520px) {
        .panel {
            position: fixed;
            top: auto;
            right: 0;
            bottom: 0;
            left: 0;
            width: auto;
            max-height: 85dvh;
            padding-bottom: calc(14px + env(safe-area-inset-bottom));
            border-radius: 16px 16px 0 0;
        }
    }
</style>
