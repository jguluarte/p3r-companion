<script>
    import { page } from "$app/state";
    import { LOCALE, MONTH_DAY } from "@constants";
    import { TIME_OF_DAY_TEXT } from "@components/time-of-day.js";

    let { persona, ...panel } = $props();

    const { game, timeline } = page.data;

    const { activity: activityIds = [], bonds = {} } = $derived(
        game.unmetPrerequisites(persona)
    );
</script>

<prerequisites {...panel}>
    <title>Unmet prerequisites</title>

    {#each activityIds as id (id)}
        {@const activity = timeline.activityWithId(id)}

        <activity class:completed={game.activities.isCompleted(activity)}>
            <words>{activity.text}</words>
            <date>{activity.date.toLocaleDateString(LOCALE, MONTH_DAY)}</date>
            <time-of-day data-time={activity.time}>
                {TIME_OF_DAY_TEXT[activity.time]}
            </time-of-day>
        </activity>
    {/each}

    {#each Object.entries(bonds) as [arcana, rank] (arcana)}
        <bond data-arcana={arcana}>
            <arcana>{arcana}</arcana> rank {rank}, now {game.bond(arcana)}
        </bond>
    {/each}
</prerequisites>
