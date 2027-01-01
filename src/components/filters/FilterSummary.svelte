<script>
    let { filters, open } = $props();

    const active = $derived(filters.filter((filter) => filter.isOn));
</script>

<button
    class={["search", { active: active.length }]}
    aria-label="Search"
    aria-haspopup="dialog"
    onclick={open}
></button>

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
