<script>
    import { page } from "$app/state";

    let { persona } = $props();

    const { skills } = page.data;
</script>

<moveset role="list" aria-label="Moves">
    <title>Moves</title>

    <columns>
        <level>Lvl</level>
        <name>Skill</name>
        <cost>Cost</cost>
        <description>Effect</description>
    </columns>

    {#each persona.moveset as move (move.name)}
        {const skill = $derived(skills.get(move.name))}

        <move
            class={[move.isUnlearned && "unlearned"]}
            role="listitem"
            data-type={skill.type}
        >
            {#if move.isInnate}
                <innate>Innate</innate>
            {:else}
                <level>{move.level}</level>
            {/if}

            <name>{skill.name}</name>
            <type>{skill.type}</type>
            <cost>{skill.cost?.text}</cost>
            <description>{skill.description}</description>
        </move>
    {/each}
</moveset>
