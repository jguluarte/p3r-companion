<script>
    import { getContext } from "svelte";
    import { LOCALE, MONTH_DAY } from "@constants";

    import DaySlice from "./DaySlice.svelte";
    import Activity from "./activities/Activity.svelte";
    import { CompletedFilter, leave } from "./completed-filter.svelte.js";

    let { day } = $props();

    const filter = getContext(CompletedFilter.key);
    const { shouldShow, hasActivityToShow } = filter;

    const weekdayOnly = { weekday: "short" };

    const date = $derived(day.date.toLocaleDateString(LOCALE, MONTH_DAY));
    const weekday = $derived(day.date.toLocaleDateString(LOCALE, weekdayOnly));

    const times = $derived(day.times.filter(hasActivityToShow));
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

<day out:leave>
    <header>{date} <weekday>{weekday}</weekday></header>

    {#if filter.shouldOfferShowCompleted(day)}
        <button aria-expanded={isShowingCompleted} {onclick}>
            {buttonText}
        </button>
    {/if}

    {#each times as section (section.time)}
        <DaySlice timeOfDay={section.time}>
            {#each activitiesToShow(section) as activity (activity.id)}
                <Activity {activity} />
            {/each}
        </DaySlice>
    {/each}
</day>
