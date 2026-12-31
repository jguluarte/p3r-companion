<script>
    import PersonaLink from "@components/personas/PersonaLink.svelte";
    import Compendium from "@components/personas/Compendium.svelte";
    import CompendiumCard from "@components/personas/CompendiumCard.svelte";

    let { persona } = $props();
</script>

<label>
    <Compendium {persona} />
    <CompendiumCard {persona} aria-hidden="true" />

    <text>
        <PersonaLink {persona} />
        <level>Lvl {persona.level}</level>
    </text>
</label>
