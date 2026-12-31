<script>
    import PageTitle from "@components/PageTitle.svelte";
    import SearchBox from "@components/SearchBox.svelte";
    import PersonaList from "@components/personas/PersonaList.svelte";
    import { Query } from "@components/query.svelte.js";
    import { Unavailable, personaFilters } from "@js/persona/search.js";

    let { data } = $props();

    const unavailable = new Unavailable();
    const offered = $derived(personaFilters(data.game.skills));

    const query = new Query(() => offered, () => searchable);
    const searchFilter = (persona) => query.matches(persona);

    // Keeps the search text when the browser's back or forward returns to
    // this page, since the page's component is recreated on each visit.
    export const snapshot = {
        capture: () => query.nameFilter.text,
        restore: (text) => (query.nameFilter.text = text),
    };

    const everyPersona = $derived(data.game.everyPersona);
    const searchable = $derived(
        query.has(unavailable) ? everyPersona : data.game.personas,
    );

    const personas = $derived(searchable.filter(searchFilter));

    const hiddenCount = $derived(
        everyPersona.filter(searchFilter).length - personas.length,
    );
    const showHidden = () => query.add(unavailable);
</script>

<PageTitle name="Personas" />

<section>
    <header>Personas</header>

    <PersonaList {personas} {hiddenCount} {showHidden}>
        {#snippet search()}
            <SearchBox {query} placeholder="Name, skill, element or Arcana" />
        {/snippet}
    </PersonaList>
</section>
