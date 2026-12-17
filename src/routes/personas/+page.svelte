<script>
    import { ALL_PERSONAS } from "@js/persona/persona.js";

    import PageTitle from "@components/PageTitle.svelte";
    import PersonaTable from "@components/PersonaTable.svelte";
</script>

<PageTitle name="Personas" />

<section>
    <h2>Personas</h2>

    <PersonaTable personas={ALL_PERSONAS} />
</section>
