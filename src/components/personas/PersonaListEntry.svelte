<script>
    import { FUSION } from "@constants";

    import ElementalAffinities from "./ElementalAffinities.svelte";

    let { persona } = $props();

    const tags = $derived.by(() => {
        const tags = [];

        if (persona.isDLC) {
            tags.push({ class: "dlc", text: "DLC" });
        }

        if (persona.fusionType === FUSION.SPECIAL) {
            tags.push({ class: "fusion", text: "Special" });
        }

        return tags;
    });
</script>

<persona data-arcana={persona.arcana.name}>
    <arcana>{persona.arcana.name}</arcana>
    <name>{persona.name}</name>
    <level>{persona.level}</level>
    <ElementalAffinities {persona} />

    <tags>
        {#each tags as tag (tag.class)}
            <tag class={tag.class}>{tag.text}</tag>
        {/each}
    </tags>
</persona>
