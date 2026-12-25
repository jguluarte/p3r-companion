<script>
    import { getContext } from "svelte";
    import { LOCALE, MONTH_DAY } from "@constants";
    import { TIME_OF_DAY_TEXT } from "@components/time-of-day.js";

    import DaySlice from "./DaySlice.svelte";
    import Activity from "./activities/Activity.svelte";
    import { CompletedFilter, leave } from "./completed-filter.svelte.js";

    let { day } = $props();

    const filter = getContext(CompletedFilter.key);
    const { isShown, hasShownActivity } = filter;

    const weekdayOnly = { weekday: "short" };

    const date = $derived(day.date.toLocaleDateString(LOCALE, MONTH_DAY));
    const weekday = $derived(day.date.toLocaleDateString(LOCALE, weekdayOnly));

    const times = $derived(day.times.filter(hasShownActivity));

    const isShowingCompleted = $derived(filter.isShowingCompleted);

    const isFinished = (section) =>
        filter.countCompleted(section) === section.activities.length;

    const lineCount = (count) => `${count} ${count === 1 ? "line" : "lines"}`;

    const done = $derived.by(() => {
        const finished = day.times.filter(isFinished);
        const finishedLines = finished.flatMap(({ activities }) => activities);
        const otherLines = filter.countCompleted(day) - finishedLines.length;

        const names = finished.map(({ time }) => TIME_OF_DAY_TEXT[time]);

        return otherLines ? [...names, lineCount(otherLines)] : names;
    });

    const buttonText = $derived(
        isShowingCompleted ? "Hide done"
                           : `Show done: ${done.join(", ")}`
    );

    const onclick = () =>
        isShowingCompleted ? filter.hideCompleted() : filter.showCompleted();

</script>

<day out:leave>
    <header>{date} <weekday>{weekday}</weekday></header>

    {#if filter.canShowCompleted(day)}
        <button aria-expanded={isShowingCompleted} {onclick}>
            {buttonText}
        </button>
    {/if}

    {#each times as section (section.time)}
        <DaySlice timeOfDay={section.time}>
            {#each section.activities.filter(isShown) as activity (activity.id)}
                <Activity {activity} />
            {/each}
        </DaySlice>
    {/each}
</day>
