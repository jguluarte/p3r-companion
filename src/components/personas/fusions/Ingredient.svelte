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
    <RegisteredMark {persona} />
    <name><PersonaLink {persona} /></name>
    <arcana>{persona.arcana}</arcana>
    <level>Lv {persona.level}</level>
</ingredient>
