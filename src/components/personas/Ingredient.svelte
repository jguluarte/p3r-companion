<script>
    import PersonaLink from "./PersonaLink.svelte";

    let { persona } = $props();
</script>

<ingredient data-arcana={persona.arcana.name}>
    <name><PersonaLink {persona} /></name>
    <arcana>{persona.arcana.name}</arcana>
    <level>Lvl {persona.level}</level>
</ingredient>
