<script>
    import PageTitle from "@components/PageTitle.svelte";
    import Persona from "@components/personas/PersonaDetail.svelte";

    let { data } = $props();

    const persona = $derived(data.persona);
</script>

<PageTitle name={persona.name} />

<Persona {persona} />
