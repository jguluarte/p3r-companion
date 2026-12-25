<script>
    import PageTitle from "@components/PageTitle.svelte";
    import PersonaList from "@components/personas/PersonaList.svelte";

    let { data } = $props();

    const { game, timeline } = $derived(data);
    const { ownedDLC, activities } = $derived(game);

    const bondRanks = $derived(timeline.bondRanks(activities));

    const isAvailable = (persona) => {
        return persona.isAvailable({ ownedDLC, bondRanks });
    };

    const personas = $derived(game.personas.filter(isAvailable));
</script>

<PageTitle name="Personas" />

<section>
    <header>Personas</header>

    <PersonaList {personas} />
</section>
