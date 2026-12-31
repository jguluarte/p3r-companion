<script>
    import { page } from "$app/state";

    let { persona, moves = persona.moves } = $props();

    const { skills } = page.data;

    const isInnate = (name) => persona.moveset.innate.includes(name);
</script>

{#snippet details(skill)}
    <name>{skill.name}</name>
    <type>{skill.type}</type>
    <cost>{skill.cost?.text}</cost>
    <description>{skill.description}</description>
{/snippet}

<moveset role="list" aria-label="Moves">
    <title>Moves</title>

    <columns>
        <level>Lvl</level>
        <name>Skill</name>
        <cost>Cost</cost>
        <description>Effect</description>
    </columns>

    {#each moves as name (name)}
        {const skill = $derived(skills.get(name))}

        <move role="listitem" data-type={skill.type}>
            {#if isInnate(name)}
                <innate>Innate</innate>
            {:else}
                <level>{persona.levelFor(name)}</level>
            {/if}

            {@render details(skill)}
        </move>
    {/each}
</moveset>
