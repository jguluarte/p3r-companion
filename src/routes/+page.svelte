<script>
    import { setContext } from "svelte";

    import Month from "@components/schedule/Month.svelte";
    import PageTitle from "@components/PageTitle.svelte";
    import { CompletedFilter } from "@components/schedule/completed-filter.svelte.js";

    let { data } = $props();

    const timeline = $derived(data.timeline);

    const filter = new CompletedFilter(() => data.game);

    setContext(CompletedFilter.key, filter);

    const months = $derived(
        Map.groupBy(
            timeline.days.filter(filter.hasActivityToShow),
            ({ date }) => `${date.getYear()}-${date.getMonth()}`
        )
    );

</script>

<PageTitle name="Schedule" />

{#each months as [month, days] (month)}
    <Month {days} />
{/each}
