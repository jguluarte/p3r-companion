<script>
    import { tick } from "svelte";

    let { found, filters, children } = $props();

    const active = $derived(filters.filter((filter) => filter.isOn));
    const clearAll = () => active.forEach((filter) => filter.clear());

    let isOpen = $state(false);

    let opener, closeButton;

    export async function open({ currentTarget }) {
        opener = currentTarget;
        isOpen = true;

        await tick();
        closeButton.focus({ preventScroll: true });
    }

    function close() {
        isOpen = false;
        opener.focus({ preventScroll: true });
    }

    function closeOnEscape(event) {
        if (isOpen && event.key === "Escape") close();
    }
</script>

<svelte:document onkeydown={closeOnEscape} />

{#if isOpen}
    <overlay role="presentation" onclick={close}></overlay>
{/if}

<filter-list
    class={{ open: isOpen }}
    role={isOpen ? "dialog" : "search"}
    aria-label="Search"
>
    <heading>
        <h2>Search</h2>
        <found>{found} found</found>

        {#if active.length}
            <button onclick={clearAll}>Clear all</button>
        {/if}

        <button bind:this={closeButton} onclick={close}>Close</button>
    </heading>

    <contents>
        {@render children()}
    </contents>
</filter-list>
