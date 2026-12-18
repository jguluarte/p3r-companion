<script>
    import { SCHEDULE_KIND } from "@constants";

    let { activity } = $props();

    const showsKind = $derived(
        activity.kind && activity.kind !== SCHEDULE_KIND.STAT,
    );
</script>

<entry class:forced={activity.isForced} data-kind={activity.kind}>
    <label>
        <input type="checkbox" />

        <text>
            {#if activity.isForced}<story>Story</story>{/if}
            {#if showsKind}<kind>{activity.kind}</kind>{/if}
            {#each activity.location as place}
                <location>{place}</location>{" "}
            {/each}
            {#if activity.stat}<stat>{activity.stat}</stat>{/if}
            {activity.text}
            {#if activity.rank}
                <rank>→ {activity.stat} {activity.rank}</rank>
            {/if}
        </text>
    </label>
</entry>
