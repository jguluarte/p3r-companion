<script>
    import Day from "./Day.svelte";
    import { leave } from "./completed-filter.svelte.js";

    let { days } = $props();
</script>

<month out:leave>
    {#each days as day (day.date)}
        <Day {day} />
    {/each}
</month>
