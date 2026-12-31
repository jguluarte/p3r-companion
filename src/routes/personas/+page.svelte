<script>
    import PageTitle from "@components/PageTitle.svelte";
    import NameSearch from "@components/NameSearch.svelte";
    import Carried from "@components/personas/Carried.svelte";
    import PersonaList from "@components/personas/PersonaList.svelte";
    import { carried } from "@components/personas/copy.svelte.js";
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

    <Carried copies={carried.copies} />

    <PersonaList {personas}>
        {#snippet search()}
            <NameSearch {filter} />
        {/snippet}
    </PersonaList>
</section>
