<script>
    import PersonaRow from "@components/PersonaRow.svelte";

    let { personas } = $props();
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
        {#each personas as persona (persona.name)}
            <PersonaRow {persona} />
        {/each}
    </tbody>
</table>
