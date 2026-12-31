<script>
    import { page } from "$app/state";

    import { PersonaCopy } from "@js/persona/copy.svelte.js";
    import { NameFilter } from "@components/name-filter.svelte.js";

    import Moveset from "../Moveset.svelte";

    let { persona, copy } = $props();

    const { game } = page.data;

    const filter = new NameFilter();
    const searchFilter = (skill) => filter.matchesAny(skill);

    const offered = $derived(
        new Set([...copy.moves, ...persona.movesAtLevel(copy.level)]),
    );

    const moves = $derived.by(() => {
        if (!filter.text) return [...offered];

        return game.skills.filter(searchFilter).map((skill) => skill.name);
    });

    const hasRoomFor = (move) => copy.knows(move) || copy.canLearn;

    const learnOrForget = (move) =>
        copy.knows(move) ? copy.forget(move) : copy.learn(move);

    function clearOnEscape(event) {
        if (event.key !== "Escape" || !filter.text) return;

        filter.text = "";
        event.preventDefault();
    }
</script>

<Moveset {persona} {moves}>
    {#snippet search()}
        <search-field>
            <input
                type="search"
                placeholder="Find a skill"
                bind:value={filter.text}
                onkeydown={clearOnEscape}
            />
        </search-field>

        <known role="status" aria-label="Moves known">
            {copy.moves.length} / {PersonaCopy.moveLimit}
        </known>
    {/snippet}

    {#snippet control(move)}
        <label>
            <input
                type="checkbox"
                aria-label={move}
                checked={copy.knows(move)}
                disabled={!hasRoomFor(move)}
                onchange={() => learnOrForget(move)}
            />
        </label>
    {/snippet}
</Moveset>
