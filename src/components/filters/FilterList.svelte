<script>
    import { tick } from "svelte";

    let { found, groups, summary, children } = $props();

    const canClear = $derived(groups.some((group) => group.canClear));
    const clearAll = () => groups.forEach((group) => group.clear());

    let isOpen = $state(false);

    let opener, closeButton, filterList;

    function isOnScreen() {
        const { top, height } = filterList.getBoundingClientRect();

        return height > 0 && top >= 0;
    }

    export async function open({ currentTarget }) {
        if (isOnScreen()) return;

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
    bind:this={filterList}
    class={{ open: isOpen }}
    role={isOpen ? "dialog" : "search"}
    aria-label="Search"
>
    <heading>
        <h2>Search</h2>
        <found>{found} found</found>

        {#if canClear}
            <button onclick={clearAll}>Clear all</button>
        {/if}

        <button bind:this={closeButton} onclick={close}>Close</button>
    </heading>

    <contents>
        {@render children()}
    </contents>

    {@render summary?.()}
</filter-list>
