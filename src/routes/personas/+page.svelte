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
        {#snippet search()}
            <!-- FIXME(#237 review): a signature or a condition stays on one
                 line, and this `<input>` is spread over five. Prettier wraps
                 it: on one line it is 89 columns, over its 80 -->
            <input
                type="search"
                placeholder="Filter by name"
                bind:value={filter.text}
            />
        {/snippet}
    </PersonaList>
</section>
