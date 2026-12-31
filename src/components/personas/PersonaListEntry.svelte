<script>
    import { page } from "$app/state";

    import PersonaLink from "./PersonaLink.svelte";
    import CompendiumCard from "./CompendiumCard.svelte";
    import ElementalAffinities from "./ElementalAffinities.svelte";

    let { persona, learned } = $props();

    const { game } = page.data;

    function _tag(text) {
        return { class: text.toLowerCase(), text };
    }

    const unmet = $derived(game.unmetPrerequisites(persona));

    const tags = $derived.by(() => [
        persona.isDLC && _tag("DLC"),
        unmet.level && _tag("Level"),
        unmet.bonds && _tag("Bonds"),
        unmet.activity && _tag("Activity"),
    ].filter(Boolean));
</script>

<persona data-arcana={persona.arcana}>
    <CompendiumCard {persona} canRegister />
    <level>{persona.level}</level>
    <name><PersonaLink {persona} /></name>
    <arcana>{persona.arcana}</arcana>

    <learns>
        {#each learned as skill (skill.name)}
            <move data-type={skill.type}>
                {skill.name}
                <level>{persona.levelFor(skill.name)}</level>
            </move>
        {/each}
    </learns>

    <tags>
        {#each tags as tag (tag.class)}
            <tag class={tag.class}>{tag.text}</tag>
        {/each}
    </tags>

    <ElementalAffinities {persona} />
</persona>
