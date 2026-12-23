<script>
    import { LOCALE, MONTH_DAY, SCHEDULE_TYPE } from "@constants";
    import { TIME_OF_DAY_TEXT } from "@components/time-of-day.js";

    import * as model from "@js/schedule/activity.js";

    import DaySlice from "./DaySlice.svelte";
    import Activity from "./activities/Activity.svelte";

    let { day } = $props();

    const weekdayOnly = { weekday: "short" };

    const date = $derived(day.date.toLocaleDateString(LOCALE, MONTH_DAY));
    const weekday = $derived(day.date.toLocaleDateString(LOCALE, weekdayOnly));

</script>

<day>
    <header>{date} <weekday>{weekday}</weekday></header>

    {#each day.times as [timeOfDay, schedules]}
        <DaySlice {timeOfDay}>
            {#each schedules as activity}
                <Activity {activity} />
            {/each}
        </DaySlice>
    {/each}
</day>
