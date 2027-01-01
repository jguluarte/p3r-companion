<script>
    import SearchGroups from "./SearchGroups.svelte";

    let { filters, search, open } = $props();

    const active = $derived(filters.filter((filter) => filter.isOn));
    const isOn = $derived(active.length > 0 || !search.isEmpty);
</script>

{#if isOn}
    <filter-summary>
        {#each active as filter (filter)}
            <button title="Clear" onclick={filter.clear}>
                <term>{filter.title}</term>
                {filter.summary}
            </button>
        {/each}

        <SearchGroups {search} {open} />
    </filter-summary>
{/if}

<button
    class={["search", { active: isOn }]}
    aria-label="Search"
    aria-haspopup="dialog"
    onclick={open}
></button>
