<script>
    import Affinities from "@components/Affinities.svelte";

    let { persona } = $props();
</script>

<tr style:--arcana-color={persona.arcana.color}>
    <td>
        <arcana>{persona.arcana.name}</arcana>
        <name>{persona.name}</name>

        {#if persona.isDLC}
            <tag class="dlc">DLC</tag>
        {:else if persona.isSpecial}
            <tag>Special</tag>
        {/if}
    </td>

    <td class="level">{persona.level}</td>

    <td class="affinities"><Affinities {persona} /></td>
</tr>
