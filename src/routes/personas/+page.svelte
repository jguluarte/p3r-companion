<script>
    import { ALL_PERSONAS } from "@js/persona/persona.js";
    import { PersonaFilter } from "@js/persona/filter.svelte.js";

    import PageTitle from "@components/PageTitle.svelte";
    import PersonaSearch from "@components/PersonaSearch.svelte";
    import PersonaTable from "@components/PersonaTable.svelte";

    const filter = new PersonaFilter();
</script>

<PageTitle name="Personas" />

<section>
    <h2>Personas</h2>

    <PersonaSearch {filter} />
    <PersonaTable personas={ALL_PERSONAS} {filter} />
</section>
