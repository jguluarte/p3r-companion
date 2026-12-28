<script>
    import { getContext } from "svelte";
    import { LOCALE, MONTH_DAY } from "@constants";

    import TimeSlot from "./TimeSlot.svelte";
    import Activity from "./activities/Activity.svelte";
    import { CompletedFilter, collapse } from "./completed-filter.svelte.js";

    let { day } = $props();

    const filter = getContext(CompletedFilter.key);
    const { shouldShow, hasActivityToShow } = filter;

    const weekdayOnly = { weekday: "short" };

    const date = $derived(day.date.toLocaleDateString(LOCALE, MONTH_DAY));
    const weekday = $derived(day.date.toLocaleDateString(LOCALE, weekdayOnly));

    const isToday = $derived(filter.isCurrentDay(day));

    const timeSlots = $derived(day.timeSlots.filter(hasActivityToShow));
    const activitiesToShow = ({ activities }) => activities.filter(shouldShow);

    const isShowingCompleted = $derived(filter.isShowingCompleted);
    const count = $derived(filter.countCompleted(day));

    const buttonText = $derived(
        isShowingCompleted ? "Hide completed"
                           : `Show completed (${count})`
    );

    const onclick = () =>
        isShowingCompleted ? filter.hideCompleted() : filter.showCompleted();

</script>

{#snippet showCompleted()}
    {#if filter.shouldOfferShowCompleted(day)}
        <button aria-expanded={isShowingCompleted} {onclick}>
            {buttonText}
        </button>
    {/if}
{/snippet}

<day aria-current={isToday ? "date" : undefined} out:collapse>
    <header>
        <date>{date}</date>
        <weekday>{weekday}</weekday>

        {#if isToday}
            <today>today</today>
        {/if}
    </header>

    {#each timeSlots as timeSlot, i (timeSlot.time)}
        <TimeSlot
            timeOfDay={timeSlot.time}
            control={i === 0 ? showCompleted : undefined}
        >
            {#each activitiesToShow(timeSlot) as activity (activity.id)}
                <Activity {activity} />
            {/each}
        </TimeSlot>
    {/each}
</day>
