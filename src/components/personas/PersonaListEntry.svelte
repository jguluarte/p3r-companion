<script>
    import PersonaLink from "./PersonaLink.svelte";
    import ElementalAffinities from "./ElementalAffinities.svelte";

    let { persona } = $props();

    function _tag(text, className = text.toLowerCase()) {
        return { class: className, text };
    }

    // prettier-ignore
    const tags = $derived.by(() => {
        const tags = [];

        if (persona.isDLC)           tags.push( _tag("DLC") );
        if (persona.isSpecialFusion) tags.push( _tag("Special", "fusion") );

        return tags;
    });

    const registeredLabel = $derived(`${persona.name} registered`);
</script>

<persona data-arcana={persona.arcana.name}>
    <registered>
        <label>
            <input
                type="checkbox"
                aria-label={registeredLabel}
                bind:checked={persona.isRegistered}
            />
        </label>
    </registered>

    <arcana>{persona.arcana.name}</arcana>
    <name><PersonaLink {persona} /></name>
    <level>{persona.level}</level>
    <ElementalAffinities {persona} />

    <tags>
        {#each tags as tag (tag.class)}
            <tag class={tag.class}>{tag.text}</tag>
        {/each}
    </tags>
</persona>
