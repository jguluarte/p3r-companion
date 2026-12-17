<script>
    import { ELEMENTS } from "@js/persona/persona.js";

    let { persona } = $props();

    const elementLabels = {
        slash:    { name: "Slash",    short: "Sl" },
        strike:   { name: "Strike",   short: "Stk" },
        pierce:   { name: "Pierce",   short: "Pi" },
        fire:     { name: "Fire",     short: "Fi" },
        ice:      { name: "Ice",      short: "Ic" },
        elec:     { name: "Elec",     short: "El" },
        wind:     { name: "Wind",     short: "Wi" },
        light:    { name: "Light",    short: "Li" },
        dark:     { name: "Dark",     short: "Da" },
        almighty: { name: "Almighty", short: "Al" },
    };

    const affinityLabels = {
        normal: { name: "normal", short: "·" },
        weak:   { name: "Weak",   short: "Wk" },
        resist: { name: "Resist", short: "Rs" },
        null:   { name: "Null",   short: "Nu" },
        repel:  { name: "Repel",  short: "Rp" },
        drain:  { name: "Drain",  short: "Dr" },
    };
</script>

<affinities>
    {#each ELEMENTS as element (element)}
        {@const affinity = persona.affinityTo(element)}
        {@const elementLabel = elementLabels[element]}
        {@const affinityLabel = affinityLabels[affinity]}

        <affinity
            class={affinity}
            role="img"
            aria-label="{elementLabel.name}: {affinityLabel.name}"
        >
            <b>{elementLabel.short}</b>{affinityLabel.short}
        </affinity>
    {/each}
</affinities>
