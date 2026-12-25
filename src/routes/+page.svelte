<script>
    import { setContext } from "svelte";

    import Month from "@components/schedule/Month.svelte";
    import PageTitle from "@components/PageTitle.svelte";
    import { CompletedFilter } from "@components/schedule/completed-filter.svelte.js";

    let { data } = $props();

    const timeline = $derived(data.timeline);

    const filter = new CompletedFilter(() => data.game);

    setContext(CompletedFilter.key, filter);

    const onclick = () =>
        filter.shouldShowCompleted = !filter.shouldShowCompleted;

    const count = $derived(filter.countCompleted(timeline.activities));

    const buttonText = $derived(
        filter.shouldShowCompleted ? "Hide completed"
                                   : `Show completed (${count})`
    );

    const months = $derived(
        Map.groupBy(
            timeline.days.filter(filter.hasShownActivity),
            ({ date }) => `${date.getYear()}-${date.getMonth()}`
        )
    );

</script>

<PageTitle name="Schedule" />

<completed-filter>
    <button aria-expanded={filter.shouldShowCompleted} {onclick}>
        {buttonText}
    </button>
</completed-filter>

{#each months as [month, days] (month)}
    <Month {days} />
{/each}
