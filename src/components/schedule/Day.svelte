<script>
    import Activity from "./Activity.svelte";

    let { day } = $props();

    const weekdayOnly = { weekday: "short" };
    const monthAndDay = { month: "numeric", day: "numeric" };

    const date = $derived(day.date.toLocaleDateString("en-US", monthAndDay));
    const weekday = $derived(day.date.toLocaleDateString("en-US", weekdayOnly));
</script>

<day>
    <h3>{date} <weekday>{weekday}</weekday></h3>

    {#each day.times as [timeOfDay, activities]}
        <time-of-day data-time={timeOfDay}>
            <h4>{timeOfDay}</h4>

            <entries>
                {#each activities as activity}
                    <Activity {activity} />
                {/each}
            </entries>
        </time-of-day>
    {/each}
</day>
