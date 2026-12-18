<script>
    import { LOCALE } from "@constants";

    import Activity from "./Activity.svelte";

    let { day } = $props();

    const weekdayOnly = { weekday: "short" };
    const monthAndDay = { month: "numeric", day: "numeric" };

    const dateText = $derived(day.date.toLocaleDateString(LOCALE, monthAndDay));
    const weekday = $derived(day.date.toLocaleDateString(LOCALE, weekdayOnly));
</script>

<day>
    <header>{dateText} <weekday>{weekday}</weekday></header>

    {#each day.times as [timeOfDay, activities]}
        <time-of-day data-time={timeOfDay}>
            <header>{timeOfDay}</header>

            <entries>
                {#each activities as activity} <Activity {activity} /> {/each}
            </entries>
        </time-of-day>
    {/each}
</day>
