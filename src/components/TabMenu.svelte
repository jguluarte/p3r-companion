<script>
    import { afterNavigate } from "$app/navigation";

    let { tabs, hamburgerWidth = $bindable() } = $props();

    let isOpen = $state(false);

    let hamburger;

    const open = () => (isOpen = true);
    const close = () => (isOpen = false);

    const show = (menu) => menu.showPopover({ source: hamburger });

    afterNavigate(close);

    function returnToHamburger() {
        close();
        hamburger.focus({ preventScroll: true });
    }

    function closeOnEscape({ key }) {
        if (isOpen && key === "Escape") returnToHamburger();
    }
</script>

<svelte:document onkeydown={closeOnEscape} />

<button
    bind:this={hamburger}
    aria-label="More sections"
    aria-expanded={isOpen}
    hidden={tabs.length === 0}
    onclick={open}
    bind:offsetWidth={hamburgerWidth}
></button>

{#if isOpen}
    <overlay role="presentation" onclick={returnToHamburger}></overlay>

    <menu popover="manual" {@attach show}>
        {#each tabs as tab (tab.route)}
            <li><a href="#{tab.route}">{tab.name}</a></li>
        {/each}
    </menu>
{/if}
