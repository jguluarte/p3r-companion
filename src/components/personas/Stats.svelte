<script>
    let { persona } = $props();

    const segments = 10;

    const highest = $derived(Math.max(...persona.stats.values()));
    const scale = $derived(Math.ceil(highest / segments) * segments);
</script>

{#snippet attribute(stat, value)}
    {@const isHighest = value === highest}
    {@const label = `${stat.name}: ${value}`}
    {@const litSegments = Math.ceil((value / scale) * segments)}

    <attribute class:highest={isHighest} aria-label={label} role="img">
        <acronym>{stat.acronym}</acronym>

        <bar>
            {#each { length: segments }, segment}
                <segment class:lit={segment < litSegments}></segment>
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
