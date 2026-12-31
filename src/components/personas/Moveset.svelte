<script>
    import { page } from "$app/state";

    let { persona, moves = persona.moves, search, control } = $props();

    const { skills } = page.data;

    const isInnate = (name) => persona.moveset.innate.includes(name);
</script>

{#snippet details(skill)}
    <name>{skill.name}</name>
    <type>{skill.type}</type>
    <cost>{skill.cost?.text}</cost>
    <description>{skill.description}</description>
{/snippet}

<moveset class={[control && "editable"]} role="list" aria-label="Moves">
    <title>Moves</title>

    {#if search}
        <search>{@render search()}</search>
    {/if}

    <columns>
        <level>Lvl</level>
        <name>Skill</name>
        <cost>Cost</cost>
        <description>Effect</description>
    </columns>

    {#each persona.sortMoves(moves) as name (name)}
        {const skill = $derived(skills.get(name))}

        <move role="listitem" data-type={skill.type}>
            {#if isInnate(name)}
                <innate>Innate</innate>
            {:else}
                <level>{persona.levelFor(name)}</level>
            {/if}

            {@render details(skill)}
            {@render control?.(name)}
        </move>
    {/each}
</moveset>
