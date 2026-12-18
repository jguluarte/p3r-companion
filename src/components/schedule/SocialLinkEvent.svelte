<script>
    let { event } = $props();

    const arcanaName = $derived(event.arcana.name);

    const hasRankUp = $derived(event.rank !== undefined);
    const rankUpText = $derived(`→ ${arcanaName} ${event.rank}`);

    const hasAnswers = $derived(event.answers.length > 0);
    const answersText = $derived(event.answers.join(", "));
</script>

<social-link-event class:forced={event.isForced} data-arcana={arcanaName}>
    <label>
        <input type="checkbox" />

        <text>
            <tags>
                {#if event.isForced}
                    <story>Story</story>
                {/if}

                <arcana>{arcanaName}</arcana>

                {#each event.location as place}
                    <location data-name={place}>{place}</location>{" "}
                {/each}
            </tags>

            {event.text}

            {#if hasRankUp}
                <rank>{rankUpText}</rank>
            {/if}

            {#if hasAnswers}
                <answers>{answersText}</answers>
            {/if}
        </text>
    </label>
</social-link-event>
