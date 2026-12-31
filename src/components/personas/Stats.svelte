<script>
    let { persona, copy } = $props();

    const segments = 10;

    const stats = $derived((copy ?? persona).stats);

    const bestStat = $derived(Math.max(...stats.values()));
    const scale = $derived(Math.ceil(bestStat / segments) * segments);

    const acronym = (stat) => stat.slice(0, 2);
    const isBest = (stat) => bestStat === stat;

    const maxSegment = (v) => Math.ceil( (v / scale) * segments );
    const hasSegment = (c, v) => c < maxSegment(v);
</script>

{#snippet attribute(stat, value)}
    <attribute
        class={[isBest(value) && "highest"]}
        aria-label="{stat}: {value}"
        role={copy ? "group" : "img"}
    >
        <acronym>{acronym(stat)}</acronym>

        <bar>
            {#each { length: segments }, i}
                <segment class={[hasSegment(i, value) && "lit"]}></segment>
            {/each}
        </bar>

        <value class={[copy?.hasEntered(stat) && "entered"]}>{value}</value>

        {#if copy}
            <button
                aria-label="Lower {stat}"
                disabled={!copy.canLower(stat)}
                onclick={() => copy.lower(stat)}
            ></button>

            <button
                aria-label="Raise {stat}"
                disabled={!copy.canRaise(stat)}
                onclick={() => copy.raise(stat)}
            ></button>
        {/if}
    </attribute>
{/snippet}

<stats>
    <title>Stats</title>

    {#each stats as [stat, value] (stat)}
        {@render attribute(stat, value)}
    {/each}
</stats>
