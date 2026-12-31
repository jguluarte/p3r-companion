<script>
    import { page } from "$app/state";

    import PersonaLink from "./PersonaLink.svelte";
    import CompendiumCard from "./CompendiumCard.svelte";
    import ElementalAffinities from "./ElementalAffinities.svelte";

    let { persona } = $props();

    const { game } = page.data;

    function _tag(text) {
        return { class: text.toLowerCase(), text };
    }

    const isHidden = $derived(!game.areAvailable([persona]));

    const tags = $derived.by(() => [
        persona.isDLC && _tag("DLC"),
    ].filter(Boolean));
</script>

<persona class={{ hidden: isHidden }} data-arcana={persona.arcana}>
    <CompendiumCard {persona} canRegister />
    <level>{persona.level}</level>
    <name>
        <PersonaLink {persona} />

        {#if isHidden}
            <hint>Hidden</hint>
        {/if}
    </name>
    <arcana>{persona.arcana}</arcana>

    <tags>
        {#each tags as tag (tag.class)}
            <tag class={tag.class}>{tag.text}</tag>
        {/each}
    </tags>

    <ElementalAffinities {persona} />
</persona>
