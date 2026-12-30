<script>
    import { page } from "$app/state";

    import PersonaLink from "./PersonaLink.svelte";
    import CompendiumCard from "./CompendiumCard.svelte";
    import RegisterPersona from "./RegisterPersona.svelte";
    import ElementalAffinities from "./ElementalAffinities.svelte";

    let { persona } = $props();

    const { compendium } = page.data.game;
    const isRegistered = $derived(compendium.has(persona));

    let isRegistering = $state(false);

    const openPopup = () => (isRegistering = true);
    const closePopup = () => (isRegistering = false);

    function _tag(text) {
        return { class: text.toLowerCase(), text };
    }

    const tags = $derived.by(() => [
        persona.isDLC && _tag("DLC"),
    ].filter(Boolean));
</script>

<persona data-arcana={persona.arcana}>
    <CompendiumCard {persona} onclick={isRegistered ? undefined : openPopup} />
    <level>{persona.level}</level>
    <name><PersonaLink {persona} /></name>
    <arcana>{persona.arcana}</arcana>

    <tags>
        {#each tags as tag (tag.class)}
            <tag class={tag.class}>{tag.text}</tag>
        {/each}
    </tags>

    <ElementalAffinities {persona} />
</persona>

{#if isRegistering}
    <RegisterPersona {persona} onclose={closePopup} />
{/if}
