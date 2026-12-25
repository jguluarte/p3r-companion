<script>
    import { getContext } from "svelte";
    import { LOCALE, MONTH_DAY } from "@constants";

    import DaySlice from "./DaySlice.svelte";
    import Activity from "./activities/Activity.svelte";
    import { CompletedFilter, leave } from "./completed-filter.svelte.js";

    let { day } = $props();

    const { isShown, hasShownActivity } = getContext(CompletedFilter.key);

    const weekdayOnly = { weekday: "short" };

    const date = $derived(day.date.toLocaleDateString(LOCALE, MONTH_DAY));
    const weekday = $derived(day.date.toLocaleDateString(LOCALE, weekdayOnly));

    const times = $derived(day.times.filter(hasShownActivity));

</script>

<day out:leave>
    <header>{date} <weekday>{weekday}</weekday></header>

    {#each times as section (section.time)}
        <DaySlice timeOfDay={section.time}>
            {#each section.activities.filter(isShown) as activity (activity.id)}
                <Activity {activity} />
            {/each}
        </DaySlice>
    {/each}
</day>
