<script>
    import { STATS } from "@js/persona/persona.js";

    let { persona } = $props();

    const highest = $derived(Math.max(...Object.values(persona.stats)));
    const fullBar = $derived(Math.ceil(highest / 10) * 10);
</script>

<stat-graph>
    <h3>Stats</h3>

    <dl>
        {#each Object.entries(STATS) as [stat, { name, short }] (stat)}
            {@const value = persona.stats[stat]}

            <div class:highest={value === highest}>
                <dt><abbr title={name}>{short}</abbr></dt>
                <dd style:--share={value / fullBar}>{value}</dd>
            </div>
        {/each}
    </dl>
</stat-graph>
