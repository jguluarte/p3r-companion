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
    const isSaved = (name) => registered?.knows(name) ?? isInnate(name);
    const isLearned = (name) => isKnown(name) && !isSaved(name);

    const saved = $derived(moves.filter((name) => !isLearned(name)));
    const learned = $derived(moves.filter(isLearned));
</script>

{#snippet move(name)}
    {const skill = $derived(skills.get(name))}

    <move role="listitem" data-type={skill.type}>
        {#if !isKnown(name)}
            <level>{persona.levelFor(name)}</level>
        {:else if isLearned(name)}
            <learned>Learned</learned>
        {:else if isInnate(name)}
            <innate>Innate</innate>
        {:else}
            <saved>Saved</saved>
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

    {#each [...persona.sortMoves(saved), ...learned] as name (name)}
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
