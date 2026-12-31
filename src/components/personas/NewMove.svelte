<script>
    import { page } from "$app/state";

    import { NameFilter } from "@components/name-filter.svelte.js";

    let { copy, details } = $props();

    const { game } = page.data;

    const mostOffered = 5;
    const filter = new NameFilter();

    const isSearching = $derived(filter.text.trim() !== "");

    const isOffered = (skill) =>
        isSearching && filter.matchesAny(skill) && !copy.knows(skill.name);

    const offered = $derived(
        game.skills.filter(isOffered).slice(0, mostOffered),
    );

    function learn(skill) {
        copy.learn(skill.name);
        filter.text = "";
    }

    // A phone's keyboard covers the page's lower half
    const moveAboveKeyboard = ({ target }) =>
        target.scrollIntoView({ block: "start" });
</script>

<new-move>
    <search-field>
        <input
            type="search"
            placeholder="Add a move"
            bind:value={filter.text}
            onfocus={moveAboveKeyboard}
        />
    </search-field>

    {#each offered as skill (skill.name)}
        <move data-type={skill.type}>
            {@render details(skill)}

            <button
                aria-label="Add {skill.name}"
                onclick={() => learn(skill)}
            ></button>
        </move>
    {/each}
</new-move>
