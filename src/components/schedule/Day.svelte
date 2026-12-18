<script>
    import { LOCALE, MONTH_DAY } from "@constants";

    import Schedule from "./Schedule.svelte";

    let { day } = $props();

    const weekdayOnly = { weekday: "short" };

    const dateText = $derived(day.date.toLocaleDateString(LOCALE, MONTH_DAY));
    const weekday = $derived(day.date.toLocaleDateString(LOCALE, weekdayOnly));
</script>

<day>
    <header>{dateText} <weekday>{weekday}</weekday></header>

    {#each day.times as [timeOfDay, schedules]}
        <time-of-day data-time={timeOfDay}>
            <header>{timeOfDay}</header>

            <entries>
                {#each schedules as schedule}
                    <Schedule {schedule} />
                {/each}
            </entries>
        </time-of-day>
    {/each}
</day>
