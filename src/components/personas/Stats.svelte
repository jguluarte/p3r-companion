<script>
    import Stat from "./Stat.svelte";

    let { persona } = $props();

    const segments = 10;

    const highest = $derived(Math.max(...persona.stats.values()));
    const scale = $derived(Math.ceil(highest / segments) * segments);
</script>

<stats style:--segments={segments}>
    <header>Stats</header>

    {#each persona.stats as [stat, value] (stat)}
        <Stat {stat} {value} {scale} {highest} />
    {/each}
</stats>
