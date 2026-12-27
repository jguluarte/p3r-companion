<script>
    import Day from "./Day.svelte";
    import { collapse } from "./completed-filter.svelte.js";

    let { days } = $props();
</script>

<month out:collapse>
    {#each days as day (day.date)}
        <Day {day} />
    {/each}
</month>
