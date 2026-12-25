<script>
    import { page } from "$app/state";

    import PersonaLink from "../PersonaLink.svelte";
    import RegisteredMark from "../RegisteredMark.svelte";

    let { persona } = $props();

    const { compendium } = page.data.game;
</script>

<ingredient
    data-arcana={persona.arcana}
    data-registered={compendium.has(persona)}
>
    <name><PersonaLink {persona} /><RegisteredMark {persona} /></name>
    <arcana-level>
        <arcana>{persona.arcana}</arcana>
        <level>Lvl {persona.level}</level>
    </arcana-level>
</ingredient>
