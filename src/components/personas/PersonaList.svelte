<script>
    import Persona from "@components/personas/PersonaListEntry.svelte";

    let { personas } = $props();
</script>

<persona-list>
    <header>
        <heading>Persona</heading>
        <level>Lv</level>
        <affinities>Affinities</affinities>
    </header>

    {#each personas as persona (persona.name)}
        <Persona {persona} />
    {/each}
</persona-list>
