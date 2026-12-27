<script>
    import PersonaLink from "../PersonaLink.svelte";
    import CompendiumCard from "../CompendiumCard.svelte";

    let { persona } = $props();
</script>

<ingredient data-arcana={persona.arcana}>
    <CompendiumCard {persona} />
    <name><PersonaLink {persona} /></name>
    <arcana>{persona.arcana}</arcana>
    <level>Lvl {persona.level}</level>
</ingredient>
