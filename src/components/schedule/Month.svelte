<script>
    import Day from "./Day.svelte";

    let { month } = $props();

    const monthAndYear = { month: "long", year: "numeric" };

    const name = $derived(month.date.toLocaleDateString("en-US", monthAndYear));
</script>

<section>
    <h2>{name}</h2>

    {#each month.days as day}
        <Day {day} />
    {/each}
</section>
