<script>
    let { sort, columns } = $props();

    const direction = (column) => (sort.isBy(column) ? sort.direction : null);
</script>

<sort-order role="group" aria-label="Sort by">
    <header>Sort by</header>

    <choices>
        {#each columns as column (column)}
            <button
                aria-pressed={sort.isBy(column)}
                aria-description={direction(column)}
                onclick={() => sort.toggle(column)}
            >
                {column}
            </button>
        {/each}
    </choices>
</sort-order>
