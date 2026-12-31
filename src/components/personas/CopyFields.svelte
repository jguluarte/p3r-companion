<script>
    import { page } from "$app/state";

    import { MAX_LEVEL, MAX_MOVES, MAX_STAT, MIN_STAT } from "@constants";
    import { NameFilter } from "@components/name-filter.svelte.js";

    import CopyNumber from "./CopyNumber.svelte";

    let { copy } = $props();

    const { game, skills } = page.data;

    const persona = $derived(copy.persona);

    const filter = new NameFilter();

    const isOwn = (skill) => persona.levelFor(skill.name) !== undefined;
    const isListed = (skill) => isOwn(skill) || copy.knows(skill.name);
    const isFound = (skill) => !isListed(skill) && filter.matchesAny(skill);

    const found = $derived(filter.text ? game.skills.filter(isFound) : []);

    function showAboveKeyboard({ target }) {
        target.scrollIntoView({ block: "start" });
    }

    function learnOrForget(name) {
        if (copy.knows(name)) return copy.forget(name);

        copy.learn(name);
        filter.text = "";
    }
</script>

{#snippet move(name, learned)}
    {const skill = $derived(skills.get(name))}

    <label data-type={skill.type}>
        <input
            type="checkbox"
            checked={copy.knows(name)}
            disabled={copy.isFull && !copy.knows(name)}
            onchange={() => learnOrForget(name)}
        />

        <skill>{name}</skill>
        <learned>{learned}</learned>
    </label>
{/snippet}

<CopyNumber
    name="level"
    value={copy.level}
    gain={copy.level - persona.level}
    canLower={copy.level > persona.level}
    canRaise={copy.level < MAX_LEVEL}
    lower={() => copy.lowerLevel()}
    raise={() => copy.raiseLevel()}
/>

<title>Stats</title>

{#each copy.stats as [stat, points] (stat)}
    <CopyNumber
        name={stat}
        value={points}
        gain={points - persona.stats.get(stat)}
        canLower={points > MIN_STAT}
        canRaise={points < MAX_STAT}
        lower={() => copy.stats.set(stat, points - 1)}
        raise={() => copy.stats.set(stat, points + 1)}
    />
{/each}

<moves>
    <title>Moves, {copy.moves.length} of {MAX_MOVES}</title>

    <search-field>
        <input
            type="search"
            placeholder="Add a move"
            bind:value={filter.text}
            onfocus={showAboveKeyboard}
        />
    </search-field>

    {#each found as skill (skill.name)}
        {@render move(skill.name)}
    {/each}

    {#each persona.moveset.innate as name (name)}
        {@render move(name, "Innate")}
    {/each}

    {#each persona.moveset.levels as [level, names] (level)}
        {#each names as name (name)}
            {@render move(name, level)}
        {/each}
    {/each}

    {#each copy.added as name (name)}
        {@render move(name, "Added")}
    {/each}
</moves>
