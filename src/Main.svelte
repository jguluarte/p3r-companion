<script>
    import jsyaml from "js-yaml";
    import personasYaml from "@data/personas.yaml?raw";

    import { Persona } from "@js/persona/persona.js";
    import { PersonaFilter } from "@js/persona/filter.js";

    import FilterRow from "@components/FilterRow.svelte";
    import PersonaTable from "@components/PersonaTable.svelte";

    const allPersonas = jsyaml.load(personasYaml).map(Persona.fromYAML);

    let search = $state("");
    let arcana = $state(null);

    const filter = $derived(new PersonaFilter({ search, arcana }));
    const shown = $derived(allPersonas.filter((p) => filter.shows(p)));
</script>

<main>
    <h1>Personas</h1>

    <FilterRow bind:search bind:arcana />
    <PersonaTable personas={shown} {filter} />
</main>

<style>
    main {
        max-width: 1400px;
        margin: auto;
        padding: 0 12px;
        container-type: inline-size;
    }

    h1 {
        margin: 26px 4px 8px;
        color: var(--accent);
        font: 700 26px/1.45 "Barlow Condensed", Inter, sans-serif;
        letter-spacing: 0.01em;
    }
</style>
