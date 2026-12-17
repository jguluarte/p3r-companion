<script>
    import { ELEMENTS } from "@js/element/element.js";
    import { AFFINITIES } from "@js/persona/persona.js";

    let { persona } = $props();
</script>

<affinities>
    {#each Object.entries(ELEMENTS) as [element, elementLabel] (element)}
        {@const affinity = persona.affinityTo(element)}
        {@const affinityLabel = AFFINITIES[affinity]}

        <affinity
            class={affinity}
            role="img"
            aria-label="{elementLabel.name}: {affinityLabel.name}"
        >
            <b>{elementLabel.short}</b>{affinityLabel.short}
        </affinity>
    {/each}
</affinities>
