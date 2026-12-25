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
            {activity.text}
            <date>{activity.date.toLocaleDateString(LOCALE, MONTH_DAY)}</date>
            <time-of-day>{TIME_OF_DAY_TEXT[activity.time]}</time-of-day>
        </activity>
    {/each}

    {#each Object.entries(bonds) as [arcana, rank] (arcana)}
        <bond data-arcana={arcana}>
            <arcana>{arcana}</arcana>
            <rank>Rank <value>{rank}</value></rank>
            <now>now <value>{game.bond(arcana)}</value></now>
        </bond>
    {/each}
</prerequisites>
