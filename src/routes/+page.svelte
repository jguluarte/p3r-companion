<script>
    import Month from "@components/schedule/Month.svelte";
    import PageTitle from "@components/PageTitle.svelte";

    let { data } = $props();

    const timeline = $derived(data.game.timeline);

    const months = $derived(
        Map.groupBy(
            timeline.days,
            ({ date }) => `${date.getYear()}-${date.getMonth()}`
        ).values()
    );

</script>

<PageTitle name="Schedule" />

{#each months as days}
    <Month {days} />
{/each}
