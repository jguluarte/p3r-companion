<script>
    import PersonaLink from "./PersonaLink.svelte";
    import ElementalAffinities from "./ElementalAffinities.svelte";
    import Compendium from "./Compendium.svelte";

    let { persona } = $props();

    function _tag(text, className = text.toLowerCase()) {
        return { class: className, text };
    }

    // prettier-ignore
    const tags = $derived.by(() => {
        const tags = [];

        if (persona.prerequisites.dlc) tags.push( _tag("DLC") );
        if (persona.isSpecialFusion)   tags.push( _tag("Special", "fusion") );

        return tags;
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
