<script>
    import { page } from "$app/state";

    import PersonaLink from "./PersonaLink.svelte";
    import ElementalAffinities from "./ElementalAffinities.svelte";

    let { persona } = $props();

    const { compendium } = page.data.game;

    function onchange(event) {
        const { checked } = event.currentTarget;

        checked ? compendium.register(persona) : compendium.unregister(persona);
    }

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
</script>

<persona data-arcana={persona.arcana.name}>
    <registered>
        <label>
            <input
                type="checkbox"
                aria-label="{persona.name} registered"
                checked={compendium.has(persona)}
                {onchange}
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
