<script>
    let { persona } = $props();
</script>

<skills>
    <title>Skills</title>

    <learned role="list">
        {#each persona.skills as [skill, level] (skill)}
            <move role="listitem">
                {#if persona.isInnate(skill)}
                    <innate>Innate</innate>
                {:else}
                    <level>Lvl <value>{level}</value></level>
                {/if}

                <name>{skill}</name>
            </move>
        {/each}
    </learned>
</skills>
