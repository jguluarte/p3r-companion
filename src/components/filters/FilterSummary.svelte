<script>
    import SearchButton from "./SearchButton.svelte";

    let { filters, open } = $props();

    const active = $derived(filters.filter((filter) => filter.isOn));
</script>

<SearchButton isActive={active.length > 0} {open} />

{#if active.length}
    <filter-summary>
        {#each active as filter (filter)}
            <button title="Clear" onclick={filter.clear}>
                <term>{filter.title}</term>
                {filter.summary}
            </button>
        {/each}
    </filter-summary>
{/if}
