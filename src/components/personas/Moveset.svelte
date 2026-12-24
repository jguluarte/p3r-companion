<script>
    let { persona } = $props();
</script>

{#snippet details(skill)}
    <name>{skill.name}</name>
    <type data-type={skill.type}>{skill.type}</type>
    <cost>{skill.cost}</cost>
    <description>{skill.description}</description>
{/snippet}

<moveset role="list" aria-label="Moves">
    <title>Moves</title>

    {#each persona.moveset.innate as skill (skill)}
        <move role="listitem">
            <innate>Innate</innate>
            {@render details(skill)}
        </move>
    {/each}

    {#each persona.moveset.levels as [level, skills] (level)}
        {#each skills as skill (skill)}
            <move role="listitem">
                <level>Lvl <value>{level}</value></level>
                {@render details(skill)}
            </move>
        {/each}
    {/each}
</moveset>
