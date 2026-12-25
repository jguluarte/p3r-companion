<script>
    import { page } from "$app/state";
    import { LOCALE, MONTH_DAY } from "@constants";
    import { dlcPackWithId } from "@js/dlc/pack.js";
    import { TIME_OF_DAY_TEXT } from "@components/time-of-day.js";

    let { persona } = $props();

    const { game, timeline } = page.data;

    const { activity = [], bonds = {}, dlc } = $derived(
        game.unmetPrerequisites(persona)
    );

    const isCompleted = (line) => game.activities.isCompleted(line);
</script>

<prerequisites role="list" aria-label="Unmet prerequisites">
    <title>Unmet prerequisites</title>

    {#each activity as id (id)}
        {@const line = timeline.activityWithId(id)}

        <activity role="listitem" class:completed={isCompleted(line)}>
            {line.text}
            <date>{line.date.toLocaleDateString(LOCALE, MONTH_DAY)}</date>
            <time-of-day>{TIME_OF_DAY_TEXT[line.time]}</time-of-day>
        </activity>
    {/each}

    {#each Object.entries(bonds) as [arcana, rank] (arcana)}
        <bond role="listitem" data-arcana={arcana}>
            <arcana>{arcana}</arcana> rank {rank}, now {game.bond(arcana)}
        </bond>
    {/each}

    {#if dlc}
        <dlc-pack role="listitem">{dlcPackWithId(dlc).name}</dlc-pack>
    {/if}
</prerequisites>
