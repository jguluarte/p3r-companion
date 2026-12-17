<script>
    import PersonaRow from "@components/PersonaRow.svelte";

    let { personas, filter } = $props();

    const shown = $derived(personas.filter((persona) => filter.shows(persona)));
</script>

<table class="personas">
    <thead>
        <tr>
            <th>Persona</th>
            <th>Lv</th>
            <th class="affinities">Affinities</th>
        </tr>
    </thead>

    <tbody>
        {#each shown as persona (persona.name)}
            <PersonaRow {persona} {filter} />
        {:else}
            <tr><td colspan="3">Nothing matches.</td></tr>
        {/each}
    </tbody>
</table>
