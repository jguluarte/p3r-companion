<script>
    import { LOCALE } from "@constants";
    import Day from "./Day.svelte";
    import { leave } from "./completed-filter.svelte.js";

    let { days }    = $props();

    const monthYear = (d) => d.toLocaleDateString(LOCALE, {
        month: "long", year: "numeric"
    });

    const header = $derived( monthYear(days[0].date) );
</script>

<month out:leave>
    <header>{header}</header>

    {#each days as day (day.date)}
        <Day {day} />
    {/each}
</month>
