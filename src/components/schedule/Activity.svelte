<script>
    import { SCHEDULE_TYPE } from "@constants";

    let { activity } = $props();

    const isStat = $derived(activity.type === SCHEDULE_TYPE.STAT);
    const isWarning = $derived(activity.type === SCHEDULE_TYPE.WARNING);

    const shouldShowType = $derived(activity.type && !isStat && !isWarning);

    const hasRankUp = $derived(activity.rank !== undefined);
    const rankUpText = $derived(`→ ${activity.stat} ${activity.rank}`);
</script>

<entry class:forced={activity.isForced} data-type={activity.type}>
    <label>
        <input type="checkbox" />

        <text>
            <tags>
                {#if activity.isForced}
                    <story>Story</story>
                {/if}

                {#if shouldShowType}
                    <type data-name={activity.type}>{activity.type}</type>
                {/if}

                {#each activity.location as place}
                    <location data-name={place}>{place}</location>{" "}
                {/each}

                {#if activity.stat}
                    <stat data-name={activity.stat}>{activity.stat}</stat>
                {/if}
            </tags>

            {#if isWarning}
                ⚠️
            {/if}

            {activity.text}

            {#if hasRankUp}
                <rank>{rankUpText}</rank>
            {/if}
        </text>
    </label>
</entry>
