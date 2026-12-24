<script>
    import { page } from "$app/state";

    import PersonaLink from "./PersonaLink.svelte";

    let { persona } = $props();

    const { compendium } = page.data.game;
</script>

<ingredient
    data-arcana={persona.arcana.name}
    data-registered={compendium.has(persona)}
>
    <name><PersonaLink {persona} /></name>
    <arcana>{persona.arcana.name}</arcana>
    <level>Lvl {persona.level}</level>
</ingredient>
