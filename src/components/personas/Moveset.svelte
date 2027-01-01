<script>
    import { page } from "$app/state";

    let {
        persona,
        copy,
        registered,
        offered,
        known,
        search,
        control,
    } = $props();

    const { skills } = page.data;

    const isInnate = (name) => persona.moveset.innate.includes(name);
    const isKnown = (name) => copy?.knows(name) ?? isInnate(name);
    const isSaved = (name) => registered?.knows(name) ?? isInnate(name);
    const isLearned = (name) => isKnown(name) && !isSaved(name);

    const held = $derived([
        ...(registered?.moves ?? []),
        ...(copy?.moves ?? []),
    ]);
    const moves = $derived(
        persona.sortMoves([...new Set([...persona.moves, ...held])]),
    );

    const isListed = (name) => moves.includes(name);
    const learnable = $derived(offered?.filter((name) => !isListed(name)));
</script>

{#snippet move(name)}
    {const skill = $derived(skills.get(name))}

    <move
        class={[!isKnown(name) && "unlearned"]}
        role="listitem"
        data-type={skill.type}
    >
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
    <heading>
        <title>Moves</title>

        {@render known?.()}
    </heading>

    <columns>
        <level>Lvl</level>
        <name>Skill</name>
        <cost>Cost</cost>
        <description>Effect</description>
    </columns>

    {#each moves as name (name)}
        {@render move(name)}
    {/each}

    {#if learnable}
        <search>{@render search()}</search>

        <learnable role="list" aria-label="Moves to learn">
            {#each learnable as name (name)}
                {@render move(name)}
            {/each}
        </learnable>
    {/if}
</moveset>
