<script>
    import PageTitle from "@components/PageTitle.svelte";
    import NameSearch from "@components/NameSearch.svelte";
    import PersonaList from "@components/personas/PersonaList.svelte";
    import { PersonaFilters } from "@components/column-filters.svelte.js";

    let { data } = $props();

    let shouldShowHidden = $state(false);

    const toggleHidden = () => (shouldShowHidden = !shouldShowHidden);

    const filters = $derived(new PersonaFilters(data));
    const searchFilter = (persona) => filters.matches(persona);

    // Keeps the search text when the browser's back or forward returns to
    // this page, since the page's component is recreated on each visit.
    export const snapshot = {
        capture: () => filters.name.text,
        restore: (text) => (filters.name.text = text),
    };

    const game = $derived(data.game);

    const isHidden = (persona) => !game.personas.includes(persona);
    const personaWord = (count) => (count === 1 ? "Persona" : "Personas");

    const searched = $derived(
        shouldShowHidden ? game.allPersonas : game.personas,
    );
    const personas = $derived(searched.filter(searchFilter));

    const hiddenCount = $derived(
        game.allPersonas.filter(isHidden).filter(searchFilter).length,
    );
</script>

<PageTitle name="Personas" />

<section>
    <header>Personas</header>

    <PersonaList {personas} {searched} {filters}>
        {#snippet search()}
            <NameSearch filter={filters.name} />

            {#if filters.isActive}
                <button onclick={filters.clear}>Clear filters</button>
            {/if}
        {/snippet}

        {#snippet hidden()}
            {#if hiddenCount}
                <hidden>
                    <button onclick={toggleHidden}>
                        {shouldShowHidden ? "Hide" : "Show"}
                        {hiddenCount} hidden {personaWord(hiddenCount)}.
                    </button>
                </hidden>
            {/if}
        {/snippet}
    </PersonaList>
</section>
