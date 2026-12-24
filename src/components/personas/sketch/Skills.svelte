<script>
    let { persona } = $props();
</script>

{#snippet learnedAt(skill)}
    {#if persona.isInnate(skill)}
        Innate
    {:else}
        Lv <value>{skill.level}</value>
    {/if}
{/snippet}

<skills>
    <title>Skills</title>

    {#each persona.skills as skill (skill.name)}
        <skill class:innate={ persona.isInnate(skill) }>
            <level>{@render learnedAt(skill)}</level>
            <name>{skill.name}</name>
        </skill>
    {/each}
</skills>
