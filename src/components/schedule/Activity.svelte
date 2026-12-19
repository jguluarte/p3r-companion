<script>
    let { activity } = $props();

    const arcanaName = $derived(activity.arcana?.name);

    function _tag(text, className = text.toLowerCase()) {
        return { class: className, text };
    }

    // prettier-ignore
    function* tagsInOrder() {
        if (activity.isForced) yield _tag("Story");

        for (const place of activity.location) yield _tag(place, "location");

        if (arcanaName)    yield _tag(arcanaName, "arcana");
        if (activity.stat) yield _tag(activity.stat, "stat");
        if (activity.type) yield _tag(activity.type, "type");
    }

    const tags = $derived([...tagsInOrder()]);

    const hasRankUp = $derived(activity.rank !== undefined);
    const rankUpName = $derived(arcanaName ?? activity.stat);
    const rankUpText = $derived(`→ ${rankUpName} ${activity.rank}`);

    const hasAnswers = $derived(activity.answers.length > 0);
</script>

<activity
    class:forced={activity.isForced}
    class:warning={activity.isWarning}
    data-arcana={arcanaName}
    data-stat={activity.stat}
    data-type={activity.type}
>
    <label>
        <input type="checkbox" />

        <text>
            <tags>
                {#each tags as tag}
                    <tag class={tag.class} data-name={tag.text}>
                        {tag.text}
                    </tag>{" "}
                {/each}
            </tags>

            {#if activity.isWarning}
                ⚠️
            {/if}

            {activity.text}

            {#if hasRankUp}
                <rank>{rankUpText}</rank>
            {/if}

            {#if hasAnswers}
                <answers>
                    <header>Answers:</header>

                    {#each activity.answers as choice}
                        <choice>{choice}</choice>
                    {/each}
                </answers>
            {/if}
        </text>
    </label>
</activity>
