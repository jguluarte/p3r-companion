<script>
    import { FUSION } from "@constants";

    import ElementalAffinities from "./ElementalAffinities.svelte";

    let { persona } = $props();

    const tags = $derived.by(() => {
        const tags = [];

        if (persona.isDLC) tags.push("dlc");
        if (persona.fusionType === FUSION.SPECIAL) tags.push("special");

        return tags;
    });
</script>

<persona data-arcana={persona.arcana.name}>
    <arcana>{persona.arcana.name}</arcana>
    <name>{persona.name}</name>
    <level>{persona.level}</level>
    <ElementalAffinities {persona} />

    {#if tags.length > 0}
        <tags>
            {#each tags as tag (tag)}
                <tag data-tag={tag}>{tag}</tag>
            {/each}
        </tags>
    {/if}
</persona>
