<script>
    let { persona, steps } = $props();

    const segments = 10;

    const bestStat = $derived(Math.max(...persona.stats.values()));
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
        role="img"
        {@attach steps?.[stat].listen}
    >
        <acronym>{acronym(stat)}</acronym>

        <bar>
            {#each { length: segments }, i}
                <segment class={[hasSegment(i, value) && "lit"]}></segment>
            {/each}
        </bar>

        <value>{value}</value>
    </attribute>
{/snippet}

<stats>
    <title>Stats</title>

    {#each persona.stats as [stat, value] (stat)}
        {@render attribute(stat, value)}
    {/each}
</stats>
