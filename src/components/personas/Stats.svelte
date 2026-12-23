<script>
    import { STAT_ACRONYM } from "@constants";

    let { persona } = $props();

    const segments = 10;

    const bestStat = $derived(Math.max(...persona.stats.values()));
    const scale = $derived(Math.ceil(bestStat / segments) * segments);

    const isBest = (stat) => bestStat === stat;

    const maxSegment = (v) => Math.ceil( (v / scale) * segments );
    const hasSegment = (c, v) => c < maxSegment(v);
</script>

{#snippet attribute(stat, value)}
    {@const label = `${stat}: ${value}`}

    <attribute class:highest={ isBest(value) } aria-label={label} role="img">
        <acronym>{STAT_ACRONYM[stat]}</acronym>

        <bar>
            {#each { length: segments }, i}
                <segment class:lit={ hasSegment(i, value) }></segment>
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
