<script>
    let { persona } = $props();
</script>

<skills>
    <title>Skills</title>

    <learned role="list">
        {#each persona.moveset.innate as skill (skill)}
            <move role="listitem">
                <innate>Innate</innate>
                <name>{skill.name}</name>
            </move>
        {/each}

        {#each persona.moveset.levels as [level, skills] (level)}
            {#each skills as skill (skill)}
                <move role="listitem">
                    <level>Lvl <value>{level}</value></level>
                    <name>{skill.name}</name>
                </move>
            {/each}
        {/each}
    </learned>
</skills>
