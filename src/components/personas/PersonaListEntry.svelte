<script>
    import { page } from "$app/state";

    import PersonaLink from "./PersonaLink.svelte";
    import ElementalAffinities from "./ElementalAffinities.svelte";

    let { persona } = $props();

    const { compendium } = page.data.game;

    const isRegistered = $derived(compendium.has(persona));

    function _tag(text, className = text.toLowerCase()) {
        return { class: className, text };
    }

    const tags = $derived.by(() => [
        persona.isDLC && _tag("DLC"),
        persona.isSpecialFusion && _tag("Special", "fusion"),
    ].filter(Boolean));
</script>

<persona data-arcana={persona.arcana}>
    {#if isRegistered}
        <registered role="img" aria-label="Registered" title="Registered">
        </registered>
    {/if}

    <arcana>{persona.arcana}</arcana>
    <name><PersonaLink {persona} /></name>
    <level>{persona.level}</level>
    <ElementalAffinities {persona} />

    <tags>
        {#each tags as tag (tag.class)}
            <tag class={tag.class}>{tag.text}</tag>
        {/each}
    </tags>
</persona>
