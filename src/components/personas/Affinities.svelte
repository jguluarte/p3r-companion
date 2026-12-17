<script module>
    import { AFFINITY, ELEMENT } from "@constants";

    const ELEMENT_LABEL = {
        [ELEMENT.SLASH]: { name: "Slash", short: "Sl" },
        [ELEMENT.STRIKE]: { name: "Strike", short: "Stk" },
        [ELEMENT.PIERCE]: { name: "Pierce", short: "Pi" },
        [ELEMENT.FIRE]: { name: "Fire", short: "Fi" },
        [ELEMENT.ICE]: { name: "Ice", short: "Ic" },
        [ELEMENT.ELEC]: { name: "Elec", short: "El" },
        [ELEMENT.WIND]: { name: "Wind", short: "Wi" },
        [ELEMENT.LIGHT]: { name: "Light", short: "Li" },
        [ELEMENT.DARK]: { name: "Dark", short: "Da" },
        [ELEMENT.ALMIGHTY]: { name: "Almighty", short: "Al" },
    };

    const AFFINITY_LABEL = {
        [AFFINITY.NORMAL]: { name: "normal", short: "·" },
        [AFFINITY.WEAK]: { name: "Weak", short: "Wk" },
        [AFFINITY.RESIST]: { name: "Resist", short: "Rs" },
        [AFFINITY.NULL]: { name: "Null", short: "Nu" },
        [AFFINITY.REPEL]: { name: "Repel", short: "Rp" },
        [AFFINITY.DRAIN]: { name: "Drain", short: "Dr" },
    };
</script>

<script>
    let { persona } = $props();
</script>

<affinities>
    {#each Object.values(ELEMENT) as element (element)}
        {@const affinity = persona.affinityTo(element)}
        {@const elementLabel = ELEMENT_LABEL[element]}
        {@const affinityLabel = AFFINITY_LABEL[affinity]}

        <affinity
            class={affinity}
            role="img"
            aria-label="{elementLabel.name}: {affinityLabel.name}"
        >
            <b>{elementLabel.short}</b>{affinityLabel.short}
        </affinity>
    {/each}
</affinities>
