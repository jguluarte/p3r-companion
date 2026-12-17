<script>
    import { ELEMENT, ELEMENT_LABEL, AFFINITY_LABEL } from "@constants";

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
