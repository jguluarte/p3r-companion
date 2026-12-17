<script>
    import { Persona } from "@js/persona/persona.js";

    import PageTitle from "@components/PageTitle.svelte";
    import PersonaList from "@components/personas/PersonaList.svelte";
</script>

<PageTitle name="Personas" />

<section>
    <h2>Personas</h2>

    <PersonaList personas={Persona.all} />
</section>
