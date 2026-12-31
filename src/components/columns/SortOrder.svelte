<script>
    import { SORT } from "@constants";

    let { column, sort = $bindable() } = $props();

    const sortBy = (direction) => (sort = { column, direction });

    function isSorted(direction) {
        return sort.column === column && sort.direction === direction;
    }
</script>

<sort role="group" aria-label="Sort">
    {#each Object.values(SORT) as direction (direction)}
        <button
            class={direction}
            aria-pressed={isSorted(direction)}
            onclick={() => sortBy(direction)}
        >
            {direction}
        </button>
    {/each}
</sort>
