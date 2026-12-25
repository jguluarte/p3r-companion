<script>
    import PageTitle from "@components/PageTitle.svelte";
    import PersonaList from "@components/personas/PersonaList.svelte";
    import { NameFilter } from "@components/name-filter.svelte.js";

    let { data } = $props();

    const filter = new NameFilter();
    const searchFilter = (persona) => filter.matchesAny(persona);

    const personas = $derived(data.game.personas.filter(searchFilter));
</script>

<PageTitle name="Personas" />

<section>
    <header>Personas</header>

    <PersonaList {personas}>
        {#snippet filters()}
            <search>
                <input
                    type="search"
                    placeholder="Filter by name"
                    bind:value={filter.text}
                />
            </search>
        {/snippet}
    </PersonaList>
</section>
