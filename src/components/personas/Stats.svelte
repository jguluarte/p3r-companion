<script>
    import { MAX_STAT } from "@constants";
    import Stepper from "@components/Stepper.svelte";

    let { persona, copy, draft, children } = $props();

    const { stats } = $derived(draft ?? copy ?? persona);

    const segments = 10;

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
        role={draft ? "group" : "img"}
    >
        <acronym>{acronym(stat)}</acronym>

        <bar>
            {#each { length: segments }, i}
                <segment class={[hasSegment(i, value) && "lit"]}></segment>
            {/each}
        </bar>

        {#if draft}
            <Stepper
                label="{persona.name}'s {stat}"
                min={persona.stats.get(stat)}
                max={MAX_STAT}
                bind:value={() => value, (changed) => stats.set(stat, changed)}
            />
        {:else}
            <value>{value}</value>
        {/if}
    </attribute>
{/snippet}

<stats>
    <title>Stats</title>

    {#each stats as [stat, value] (stat)}
        {@render attribute(stat, value)}
    {/each}

    {@render children?.()}
</stats>
