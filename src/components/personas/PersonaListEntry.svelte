<script>
    import PersonaLink from "./PersonaLink.svelte";
    import ElementalAffinities from "./ElementalAffinities.svelte";
    import Compendium from "./Compendium.svelte";

    let { persona } = $props();

    function _tag(text, className = text.toLowerCase()) {
        return { class: className, text };
    }

    const tags = $derived.by(() => {
        return [
            persona.isDLC && _tag("DLC"),
            persona.isSpecialFusion && _tag("Special", "fusion"),
        ].filter(Boolean);
    });
</script>

<persona data-arcana={persona.arcana}>
    <registered>
        <label>
            <Compendium {persona} aria-label="{persona.name} registered" />
        </label>
    </registered>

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
