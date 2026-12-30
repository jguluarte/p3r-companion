<script>
    import { page } from "$app/state";
    import { LOCALE, MONTH_DAY } from "@constants";
    import TimeOfDay from "@components/TimeOfDay.svelte";

    let { persona, ...panel } = $props();

    const { game, timeline } = page.data;

    const {
        level,
        activity: activityIds = [],
        bonds = {},
    } = $derived(game.unmetPrerequisites(persona));
</script>

<prerequisites {...panel}>
    <title>Unmet prerequisites</title>

    {#if level}
        <level>Level {level}, now {game.settings.playerLevel}</level>
    {/if}

    {#each activityIds as id (id)}
        {const activity = $derived(timeline.activityWithId(id))}

        <activity class={[game.isCompleted(activity) && "completed"]}>
            {activity.text}
            <date>{activity.date.toLocaleDateString(LOCALE, MONTH_DAY)}</date>
            <TimeOfDay time={activity.time} />
        </activity>
    {/each}

    {#each Object.entries(bonds) as [arcana, rank] (arcana)}
        <bond data-arcana={arcana}>
            <arcana>{arcana}</arcana> rank {rank}, now {game.bond(arcana)}
        </bond>
    {/each}
</prerequisites>
