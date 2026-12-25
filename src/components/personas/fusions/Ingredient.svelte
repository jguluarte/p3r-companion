<script>
    import { page } from "$app/state";

    import PersonaLink from "../PersonaLink.svelte";
    import Registration from "../Registration.svelte";

    let { persona } = $props();

    const { compendium } = page.data.game;

    const isRegistered = $derived(compendium.has(persona));
</script>

<ingredient data-arcana={persona.arcana} data-registered={isRegistered}>
    <name>
        <Registration {isRegistered} />
        <PersonaLink {persona} />
    </name>
    <arcana>{persona.arcana}</arcana>
    <level>Lvl {persona.level}</level>
</ingredient>
