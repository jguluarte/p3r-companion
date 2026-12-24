<script>
    let { persona } = $props();
</script>

{#snippet details(skill)}
    <name>{skill.name}</name>
    <type>{skill.type}</type>
    <cost>{skill.cost}</cost>
    <description>{skill.description}</description>
{/snippet}

<moveset role="list" aria-label="Moves">
    <title>Moves</title>

    {#each persona.moveset.innate as skill (skill)}
        <move role="listitem" data-type={skill.type}>
            <innate>Innate</innate>
            {@render details(skill)}
        </move>
    {/each}

    {#each persona.moveset.levels as [level, skills] (level)}
        {#each skills as skill (skill)}
            <move role="listitem" data-type={skill.type}>
                <level>Lvl <value>{level}</value></level>
                {@render details(skill)}
            </move>
        {/each}
    {/each}
</moveset>
