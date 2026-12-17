<script>
    import ElementalAffinities from "./ElementalAffinities.svelte";

    let { persona } = $props();
</script>

<persona data-arcana={persona.arcana.name}>
    <arcana>{persona.arcana.name}</arcana>
    <name>{persona.name}</name>

    {#if persona.hasTags()}
        <tags>
            {#each persona.tags as tag (tag)}
                <tag data-tag={tag}>{tag}</tag>
            {/each}
        </tags>
    {/if}

    <level>{persona.level}</level>
    <ElementalAffinities {persona} />
</persona>
