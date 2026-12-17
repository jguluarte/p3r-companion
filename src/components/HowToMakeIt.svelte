<script module>
    export const title = "How to make it";
</script>

<script>
    import FusionList from "@components/FusionList.svelte";
    import PersonaLink from "@components/PersonaLink.svelte";

    let { fusions } = $props();

    const lowestLevelsFirst = (one, other) => {
        const byLevelNeeded = one.levelNeeded - other.levelNeeded;

        return byLevelNeeded || one.totalLevel - other.totalLevel;
    };

    const levelNeeded = (fusion) => fusion.levelNeeded;
</script>

<FusionList
    {title}
    fusions={fusions.toSorted(lowestLevelsFirst)}
    levelOf={levelNeeded}
>
    {#snippet names(fusion)}
        {#each fusion.ingredients as ingredient, index (ingredient)}
            {#if index > 0}+{/if}
            <PersonaLink persona={ingredient} />
        {/each}
    {/snippet}
</FusionList>
