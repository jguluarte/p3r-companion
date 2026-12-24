<script>
    import { LOCALE, MONTH_DAY, SCHEDULE_TYPE } from "@constants";

    import DaySlice from "./DaySlice.svelte";
    import Activity from "./activities/Activity.svelte";

    let { day } = $props();

    const weekdayOnly = { weekday: "short" };

    const date = $derived(day.date.toLocaleDateString(LOCALE, MONTH_DAY));
    const weekday = $derived(day.date.toLocaleDateString(LOCALE, weekdayOnly));

</script>

<day>
    <header>{date} <weekday>{weekday}</weekday></header>

    {#each day.times as section}
        <DaySlice timeOfDay={section.time}>
            {#each section.activities as activity}
                <Activity {activity} />
            {/each}
        </DaySlice>
    {/each}
</day>
