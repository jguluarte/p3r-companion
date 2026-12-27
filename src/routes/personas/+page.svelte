<script>
    import PageTitle from "@components/PageTitle.svelte";
    import PersonaList from "@components/personas/PersonaList.svelte";
    import { NameFilter } from "@components/name-filter.svelte.js";

    let { data } = $props();

    const filter = new NameFilter();
    const searchFilter = (persona) => filter.matchesAny(persona);

    // Keeps the search text when the browser's back or forward returns to
    // this page, since the page's component is recreated on each visit.
    export const snapshot = {
        capture: () => filter.text,
        restore: (text) => (filter.text = text),
    };

    const personas = $derived(data.game.personas.filter(searchFilter));
</script>

<PageTitle name="Personas" />

<section>
    <header>Personas</header>

    <PersonaList {personas}>
        {#snippet search()}
            <search-field>
                <input
                    type="search"
                    placeholder="Filter by name"
                    bind:value={filter.text}
                />
            </search-field>
        {/snippet}
    </PersonaList>
</section>
