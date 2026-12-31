<script>
    import { page } from "$app/state";

    import NameSearch from "@components/NameSearch.svelte";
    import { NameFilter } from "@components/name-filter.svelte.js";

    import { carried } from "./copy.svelte.js";

    let { copy } = $props();

    const { game } = page.data;
    const filter = new NameFilter();

    let isOpen = $state(false);

    const toggle = () => (isOpen = !isOpen);

    const carriedMoves = $derived(
        carried.copies.flatMap(({ moves }) => moves),
    );

    const isCarried = (skill) => carriedMoves.includes(skill.name);
    const isSearched = (skill) => filter.matchesAny(skill);
    const isUnknown = (skill) => !copy.moves.includes(skill.name);

    const isOffered = $derived(filter.text.trim() ? isSearched : isCarried);
    const offered = $derived(
        game.skills.filter(isUnknown).filter(isOffered),
    );
</script>

<add-move>
    <button aria-expanded={isOpen} onclick={toggle}>Add a move</button>

    {#if isOpen}
        <NameSearch {filter} />

        {#each offered as skill (skill.name)}
            <button
                data-type={skill.type}
                onclick={() => copy.learn(skill.name)}
            >
                {skill.name}
            </button>
        {/each}
    {/if}
</add-move>
