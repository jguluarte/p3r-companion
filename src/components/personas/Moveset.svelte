<script>
    import { page } from "$app/state";

    import SkillType from "@components/skills/SkillType.svelte";

    let { persona } = $props();

    const { skills } = page.data;
</script>

{#snippet details(skill)}
    <name>{skill.name}</name>
    <SkillType type={skill.type} />
    <cost>{skill.cost?.text}</cost>
    <description>{skill.description}</description>
{/snippet}

<moveset role="list" aria-label="Moves">
    <title>Moves</title>

    {#each persona.moveset.innate as name (name)}
        {@const skill = skills.get(name)}

        <move role="listitem" data-type={skill.type}>
            <innate>Innate</innate>
            {@render details(skill)}
        </move>
    {/each}

    {#each persona.moveset.levels as [level, names] (level)}
        {#each names as name (name)}
            {@const skill = skills.get(name)}

            <move role="listitem" data-type={skill.type}>
                <level>Lvl <value>{level}</value></level>
                {@render details(skill)}
            </move>
        {/each}
    {/each}
</moveset>
