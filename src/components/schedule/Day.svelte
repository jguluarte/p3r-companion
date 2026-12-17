<script>
    import { TIME_OF_DAY } from "@constants";

    import Activity from "@components/schedule/Activity.svelte";

    let { day, previous } = $props();

    const monthAndDay = { month: "numeric", day: "numeric" };
    const weekdayOnly = { weekday: "short" };

    const shortDate = (date) => date.toLocaleDateString("en-US", monthAndDay);
    const weekdayOf = (date) => date.toLocaleDateString("en-US", weekdayOnly);
    const isDarkHour = (timeOfDay) => timeOfDay === TIME_OF_DAY.DARK_HOUR;

    const date = $derived(shortDate(day.date));
    const weekday = $derived(weekdayOf(day.date));

    const freeDays = $derived(previous ? day.freeDaysSince(previous) : []);
    const freeBefore = $derived(listDates(freeDays.map(shortDate)));

    function listDates(dates) {
        if (dates.length > 3) return `${dates[0]}–${dates.at(-1)}`;

        return dates.join(", ");
    }
</script>

<day>
    <heading>
        <h3>{date} <weekday>{weekday}</weekday></h3>
        {#if freeBefore}<free>Free before: {freeBefore}</free>{/if}
    </heading>

    {#each day.times as [timeOfDay, schedules]}
        <time-of-day>
            <h4 class:dark-hour={isDarkHour(timeOfDay)}>{timeOfDay}</h4>

            <entries>
                {#each schedules as schedule}
                    <Activity {schedule} />
                {/each}
            </entries>
        </time-of-day>
    {/each}
</day>
