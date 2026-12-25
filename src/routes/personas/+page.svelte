<script>
    import PageTitle from "@components/PageTitle.svelte";
    import PersonaList from "@components/personas/PersonaList.svelte";

    let { data } = $props();

    const personas = $derived(data.game.availablePersonas);
</script>

<PageTitle name="Personas" />

<section>
    <header>Personas</header>

    <PersonaList {personas} />
</section>
