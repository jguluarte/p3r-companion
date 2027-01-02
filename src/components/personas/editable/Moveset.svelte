<script>
    import { page } from "$app/state";

    import { PersonaCopy } from "@js/persona/copy.svelte.js";
    import { NameFilter } from "@components/name-filter.svelte.js";

    import Moveset from "../Moveset.svelte";

    let { persona, copy, registered, onchange } = $props();

    const { game } = page.data;

    const filter = new NameFilter();
    const searchFilter = (skill) => filter.matchesAny(skill);

    let searchField = $state();

    const found = $derived(
        game.skills.filter(searchFilter).map((skill) => skill.name),
    );
    const offered = $derived(filter.text ? found : []);

    const hasRoomFor = (move) => copy.knows(move) || copy.canLearn;

    function learn(move) {
        const wasSearching = Boolean(filter.text);

        copy.learn(move);
        filter.text = "";

        if (wasSearching) searchField.focus();
    }

    function learnOrForget(move) {
        if (copy.knows(move)) copy.forget(move);
        else learn(move);

        onchange();
    }

    function clearOnEscape(event) {
        if (event.key !== "Escape" || !filter.text) return;

        filter.text = "";
        event.preventDefault();
    }
</script>

<Moveset {persona} {copy} {registered} {offered}>
    {#snippet known()}
        <known role="status" aria-label="Moves known">
            {#if copy.hasTooManyMoves}
                <warning>Too many moves</warning>
            {/if}

            <count>{copy.moves.length} / {PersonaCopy.moveLimit}</count>
        </known>
    {/snippet}

    {#snippet search()}
        <search-field>
            <input
                type="search"
                placeholder="Find a skill"
                bind:this={searchField}
                bind:value={filter.text}
                onkeydown={clearOnEscape}
            />
        </search-field>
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
