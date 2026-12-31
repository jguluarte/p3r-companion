<script>
    import { page } from "$app/state";

    import PersonaLink from "./PersonaLink.svelte";
    import CompendiumCard from "./CompendiumCard.svelte";
    import ElementalAffinities from "./ElementalAffinities.svelte";

    let { persona } = $props();

    const { game } = page.data;

    const isAvailable = $derived(game.areAvailable([persona]));

    function _tag(text) {
        return { class: text.toLowerCase(), text };
    }

    function _unavailableTag() {
        const { level, ...locks } = game.unmetPrerequisites(persona);
        const isLocked = Object.keys(locks).length > 0;
        const text = isLocked ? "Locked" : `Level ${level}`;

        return { class: "unavailable", text };
    }

    const tags = $derived.by(() => [
        persona.isDLC && _tag("DLC"),
        !isAvailable && _unavailableTag(),
    ].filter(Boolean));
</script>

<persona data-arcana={persona.arcana}>
    <CompendiumCard {persona} canRegister />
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
