<script>
    import { page } from "$app/state";

    import PersonaLink from "../PersonaLink.svelte";

    let { persona } = $props();

    const { compendium } = page.data.game;
</script>

<ingredient
    data-arcana={persona.arcana}
    data-registered={compendium.has(persona)}
>
    <name><PersonaLink {persona} /></name>
    <arcana>{persona.arcana}</arcana>
    <level>Lvl <value>{persona.level}</value></level>
</ingredient>
