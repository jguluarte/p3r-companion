<script>
    import Day from "./Day.svelte";

    let { month } = $props();

    const monthAndYear = { month: "long", year: "numeric" };

    const name = $derived(month.date.toLocaleDateString("en-US", monthAndYear));
</script>

<month>
    <header>{name}</header>

    {#each month.days as day}
        <Day {day} />
    {/each}
</month>
