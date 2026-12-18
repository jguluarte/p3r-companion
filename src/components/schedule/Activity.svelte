<script>
    import { SCHEDULE_TYPE } from "@constants";

    let { activity } = $props();

    const showsType = $derived(
        activity.type && activity.type !== SCHEDULE_TYPE.STAT,
    );

    const raisesTo = $derived(
        activity.rank && `→ ${activity.stat} ${activity.rank}`,
    );
</script>

<entry class:forced={activity.isForced} data-type={activity.type}>
    <label>
        <input type="checkbox" />

        <text>
            {#if activity.isForced}
                <story>Story</story>
            {/if}

            {#if showsType}
                <type>{activity.type}</type>
            {/if}

            {#each activity.location as place}
                <location>{place}</location>{" "}
            {/each}

            {#if activity.stat}
                <stat>{activity.stat}</stat>
            {/if}

            {activity.text}

            {#if raisesTo}
                <rank>{raisesTo}</rank>
            {/if}
        </text>
    </label>
</entry>
