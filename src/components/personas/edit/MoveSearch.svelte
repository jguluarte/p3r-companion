<script>
    import { onMount } from "svelte";
    import { page } from "$app/state";

    import { NameFilter } from "@components/name-filter.svelte.js";

    let { persona, copy, onselect, onclose } = $props();

    const { game, skills } = page.data;

    const filter = new NameFilter();

    let dialog;

    const isMissing = ({ name }) => !copy.moves.includes(name);

    const ownMoves = $derived(persona.moves.map((name) => skills.get(name)));
    const namedMoves = $derived(
        game.skills.filter((skill) => filter.matchesAny(skill)),
    );

    const moves = $derived(
        (filter.text ? namedMoves : ownMoves).filter(isMissing),
    );

    const close = () => dialog.close();

    function select(skill) {
        close();
        onselect(skill.name);
    }

    onMount(() => dialog.showModal());
</script>

<dialog bind:this={dialog} aria-label="Find a move" {onclose}>
    <overlay role="presentation" onclick={close}></overlay>

    <move-search>
        <search-field>
            <input
                type="search"
                placeholder="Any other move"
                bind:value={filter.text}
            />
        </search-field>

        <moves>
            {#each moves as skill (skill.name)}
                <button data-type={skill.type} onclick={() => select(skill)}>
                    {skill.name}
                </button>
            {:else}
                <none>None</none>
            {/each}
        </moves>
    </move-search>
</dialog>
