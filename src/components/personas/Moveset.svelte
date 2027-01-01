<script>
    import { page } from "$app/state";

    let {
        persona,
        copy,
        moves = copy?.moves ?? persona.moves,
        registered,
        learnable,
        search,
        control,
    } = $props();

    const { skills } = page.data;

    const isInnate = (name) => persona.moveset.innate.includes(name);
    const isKnown = (name) => copy?.knows(name) ?? isInnate(name);
</script>

{#snippet move(name)}
    {const skill = $derived(skills.get(name))}

    <move role="listitem" data-type={skill.type}>
        {#if !isKnown(name)}
            <level>{persona.levelFor(name)}</level>
        {:else if isInnate(name)}
            <innate>Innate</innate>
        {:else if registered.knows(name)}
            <saved>Saved</saved>
        {:else}
            <learned>Learned</learned>
        {/if}

        <name>{skill.name}</name>
        <type>{skill.type}</type>
        <cost>{skill.cost?.text}</cost>
        <description>{skill.description}</description>

        {@render control?.(name)}
    </move>
{/snippet}

<moveset class={[control && "editable"]} role="list" aria-label="Moves">
    <title>Moves</title>

    <columns>
        <level>Lvl</level>
        <name>Skill</name>
        <cost>Cost</cost>
        <description>Effect</description>
    </columns>

    {#each persona.sortMoves(moves) as name (name)}
        {@render move(name)}
    {/each}

    {#if learnable}
        <search>{@render search()}</search>

        <learnable role="list" aria-label="Moves to learn">
            {#each persona.sortMoves(learnable) as name (name)}
                {@render move(name)}
            {/each}
        </learnable>
    {/if}
</moveset>
