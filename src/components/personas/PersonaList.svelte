<script>
    import Persona from "./PersonaListEntry.svelte";

    let { personas } = $props();
</script>

<persona-list>
    <column-names>
        <heading>Persona</heading>
        <level>Lvl</level>
        <elemental-affinities>Affinities</elemental-affinities>
    </column-names>

    {#each personas as persona (persona.name)}
        <Persona {persona} />
    {/each}
</persona-list>
