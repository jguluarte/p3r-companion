<script>
    let { sort, columns } = $props();
</script>

<sort-order role="group" aria-label="Sort by">
    <header>Sort by</header>

    <choices>
        {#each columns as column (column)}
            <button
                aria-pressed={sort.isBy(column)}
                title={sort.directionFor(column)}
                onclick={() => sort.toggle(column)}
            >
                {column}
            </button>
        {/each}
    </choices>
</sort-order>
