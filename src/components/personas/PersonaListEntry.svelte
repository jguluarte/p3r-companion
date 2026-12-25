<script>
    import PersonaLink from "./PersonaLink.svelte";
    import CompendiumCard from "./CompendiumCard.svelte";
    import ElementalAffinities from "./ElementalAffinities.svelte";

    let { persona } = $props();

    function _tag(text, className = text.toLowerCase()) {
        return { class: className, text };
    }

    const tags = $derived.by(() => [
        persona.isDLC && _tag("DLC"),
        persona.isSpecialFusion && _tag("Special", "fusion"),
    ].filter(Boolean));
</script>

<persona data-arcana={persona.arcana}>
    <CompendiumCard {persona} />
    <name><PersonaLink {persona} /></name>

    <tags>
        {#each tags as tag (tag.class)}
            <tag class={tag.class}>{tag.text}</tag>
        {/each}
    </tags>

    <arcana>{persona.arcana}</arcana>
    <level>{persona.level}</level>
    <ElementalAffinities {persona} />
</persona>
