<script>
    import { page } from "$app/state";

    import PersonaLink from "../PersonaLink.svelte";
    import CompendiumCard from "../CompendiumCard.svelte";

    let { persona } = $props();

    const { compendium } = page.data.game;
</script>

<ingredient
    data-arcana={persona.arcana}
    data-registered={compendium.has(persona)}
>
    <CompendiumCard {persona} />
    <name><PersonaLink {persona} /></name>
    <arcana>{persona.arcana}</arcana>
    <level>Lvl {persona.level}</level>
</ingredient>
