<script>
    let { filters, open } = $props();

    const active = $derived(filters.filter((filter) => filter.isOn));
</script>

<button class="filters" aria-haspopup="dialog" onclick={open}>
    Filters

    {#if active.length}
        <count>{active.length}</count>
    {/if}
</button>

{#if active.length}
    <filter-summary>
        {#each active as filter (filter.title)}
            <button title="Clear" onclick={filter.clear}>
                <term>{filter.title}</term>
                {filter.summary}
            </button>
        {/each}
    </filter-summary>
{/if}
