<script>
    import jsyaml from "js-yaml";
    import personasYaml from "@data/personas.yaml?raw";

    import { Persona } from "@js/persona/persona.js";

    import PageTitle from "@components/PageTitle.svelte";
    import PersonaList from "@components/personas/PersonaList.svelte";

    const personas = jsyaml.load(personasYaml).map(Persona.fromYAML);
</script>

<PageTitle name="Personas" />

<section>
    <header>Personas</header>

    <PersonaList {personas} />
</section>
