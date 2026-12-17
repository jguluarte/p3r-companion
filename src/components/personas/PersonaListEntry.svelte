<script>
    import Affinities from "@components/personas/Affinities.svelte";

    let { persona } = $props();
</script>

<persona style:--arcana-color={persona.arcana.color}>
    <heading>
        <arcana>{persona.arcana.name}</arcana>
        <name>{persona.name}</name>

        {#if persona.isDLC}
            <tag class="dlc">DLC</tag>
        {:else if persona.isSpecial}
            <tag>Special</tag>
        {/if}
    </heading>

    <level>{persona.level}</level>

    <Affinities {persona} />
</persona>
