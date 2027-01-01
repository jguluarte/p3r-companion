<script>
    import { page } from "$app/state";

    import { PersonaCopy } from "@js/persona/copy.svelte.js";
    import { NameFilter } from "@components/name-filter.svelte.js";

    import Moveset from "../Moveset.svelte";

    let { persona, copy, registered, onchange } = $props();

    const { game } = page.data;

    const filter = new NameFilter();
    const searchFilter = (skill) => filter.matchesAny(skill);

    const found = $derived(
        game.skills.filter(searchFilter).map((skill) => skill.name),
    );
    const reached = $derived(persona.movesAtLevel(copy.level));
    const offered = $derived(filter.text ? found : reached);

    const isUnsaved = (move) => !registered.knows(move);
    const learnable = $derived(
        [...new Set([...copy.moves, ...offered])].filter(isUnsaved),
    );

    const hasRoomFor = (move) => copy.knows(move) || copy.canLearn;

    function learnOrForget(move) {
        if (copy.knows(move)) copy.forget(move);
        else copy.learn(move);

        onchange();
    }

    function clearOnEscape(event) {
        if (event.key !== "Escape" || !filter.text) return;

        filter.text = "";
        event.preventDefault();
    }
</script>

<Moveset {persona} {copy} {registered} moves={registered.moves} {learnable}>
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
