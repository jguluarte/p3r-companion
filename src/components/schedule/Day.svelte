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

    const isGameDay = $derived(
        day.date.toDateString() === game.date.toDateString()
    );

    const isCurrent = (time) => isGameDay && time === game.timeOfDay;
</script>

<day>
    <header>
        <date aria-current={isGameDay ? "date" : undefined}>{date}</date>
        <weekday>{weekday}</weekday>
    </header>

    {#each day.times as section}
        <DaySlice timeOfDay={section.time} isCurrent={isCurrent(section.time)}>
            {#each section.activities as activity}
                <Activity {activity} />
            {/each}
        </DaySlice>
    {/each}
</day>
