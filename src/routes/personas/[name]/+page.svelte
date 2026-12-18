<script>
    import PageTitle from "@components/PageTitle.svelte";
    import Persona from "@components/personas/PersonaDetail.svelte";

    let { data } = $props();
</script>

<PageTitle name={data.persona.name} />

<Persona persona={data.persona} />
