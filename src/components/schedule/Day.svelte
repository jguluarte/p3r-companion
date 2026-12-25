<script>
    import { page } from "$app/state";
    import { LOCALE, MONTH_DAY } from "@constants";

    import DaySlice from "./DaySlice.svelte";
    import Activity from "./activities/Activity.svelte";

    let { day } = $props();

    const { game } = page.data;

    const weekdayOnly = { weekday: "short" };

    const date = $derived(day.date.toLocaleDateString(LOCALE, MONTH_DAY));
    const weekday = $derived(day.date.toLocaleDateString(LOCALE, weekdayOnly));

    const isToday = $derived(day.date.getTime() === game.date.getTime());

</script>

<day class:today={isToday}>
    <header>
        {date} <weekday>{weekday}</weekday>

        {#if isToday} <today>Today</today> {/if}
    </header>

    {#each day.times as section}
        <DaySlice timeOfDay={section.time} {isToday}>
            {#each section.activities as activity}
                <Activity {activity} />
            {/each}
        </DaySlice>
    {/each}
</day>
