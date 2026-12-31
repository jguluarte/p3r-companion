<script>
    import { page } from "$app/state";

    let { persona } = $props();

    const { skills } = page.data;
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

    {#each persona.moveset.innate as name (name)}
        {const skill = $derived(skills.get(name))}

        <move role="listitem" data-type={skill.type}>
            <innate>Innate</innate>
            {@render details(skill)}
        </move>
    {/each}

    {#each persona.moveset.levels as [level, names] (level)}
        {#each names as name (name)}
            {const skill = $derived(skills.get(name))}

            <move role="listitem" data-type={skill.type}>
                <level>{level}</level>
                {@render details(skill)}
            </move>
        {/each}
    {/each}

    {#each persona.moveset.added as name (name)}
        {const skill = $derived(skills.get(name))}

        <move role="listitem" data-type={skill.type}>
            <added>Added</added>
            {@render details(skill)}
        </move>
    {/each}
</moveset>
