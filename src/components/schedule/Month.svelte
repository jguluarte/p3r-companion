<script>
    import { LOCALE } from "@constants";
    import Day from "./Day.svelte";

    let { days }    = $props();

    const monthYear = (d) => d.toLocaleDateString(LOCALE, {
        month: "long", year: "numeric"
    });

    const header = $derived( monthYear(days[0].date) );
</script>

<month>
    <header>{header}</header>

    {#each days as day}
        <Day {day} />
    {/each}
</month>
