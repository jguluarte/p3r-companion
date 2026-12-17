<script>
    import Persona from "./PersonaListEntry.svelte";

    let { personas } = $props();
</script>

<persona-list>
    <header>
        <heading>Persona</heading>
        <level>Lv</level>
        <elemental-affinities>Affinities</elemental-affinities>
    </header>

    {#each personas as persona (persona.name)}
        <Persona {persona} />
    {/each}
</persona-list>
