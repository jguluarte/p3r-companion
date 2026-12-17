<script>
    import Affinities from "@components/Affinities.svelte";

    let { persona, filter } = $props();

    const skillsFound = $derived(filter.skillsFound(persona).slice(0, 2));

    const describeSkill = (learned) => {
        const { name } = learned.skill;

        if (persona.isInnate(learned)) return `${name} from the start`;

        return `${name} at Lv ${learned.level}`;
    };
</script>

<tr style:--arcana-color={persona.arcana.color}>
    <td>
        <arcana>{persona.arcana.name}</arcana>
        <a href="#/personas/{persona.slug}">{persona.name}</a>

        {#if persona.isDLC}
            <tag class="dlc">DLC</tag>
        {:else if persona.isSpecial}
            <tag>Special</tag>
        {/if}

        {#if skillsFound.length}
            <small>{skillsFound.map(describeSkill).join(", ")}</small>
        {/if}
    </td>

    <td class="level">{persona.level}</td>

    <td class="affinities"><Affinities {persona} /></td>
</tr>
