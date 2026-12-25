<script>
    import Persona from "./PersonaListEntry.svelte";

    let { personas } = $props();
</script>

<persona-list>
    <columns>
        <heading>Persona</heading>
        <level>Lvl</level>
        <elemental-affinities>Affinities</elemental-affinities>
    </columns>

    {#each personas as persona (persona.name)}
        <Persona {persona} />
    {/each}

    {#if !personas.length}
        <none>None</none>
    {/if}
</persona-list>
