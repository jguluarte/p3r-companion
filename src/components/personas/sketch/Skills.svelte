<script>
    let { persona } = $props();
</script>

<skills>
    <title>Skills</title>

    {#each persona.moveset.innate as skill (skill)}
        <skill class="innate">
            <level>Innate</level>
            <name>{skill.name}</name>
        </skill>
    {/each}

    {#each persona.moveset.levels as [level, skills] (level)}
        {#each skills as skill (skill)}
            <skill>
                <level>Lv <value>{level}</value></level>
                <name>{skill.name}</name>
            </skill>
        {/each}
    {/each}
</skills>
