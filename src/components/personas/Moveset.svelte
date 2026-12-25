<script>
    import { page } from "$app/state";

    import SkillDetails from "@components/skills/SkillDetails.svelte";

    let { persona } = $props();

    const { skills } = page.data;
</script>

<moveset role="list" aria-label="Moves">
    <title>Moves</title>

    {#each persona.moveset.innate as name (name)}
        {@const skill = skills.get(name)}

        <move role="listitem" data-type={skill.type}>
            <innate>Innate</innate>
            <SkillDetails {skill} />
        </move>
    {/each}

    {#each persona.moveset.levels as [level, names] (level)}
        {#each names as name (name)}
            {@const skill = skills.get(name)}

            <move role="listitem" data-type={skill.type}>
                <level>Lvl <value>{level}</value></level>
                <SkillDetails {skill} />
            </move>
        {/each}
    {/each}
</moveset>
