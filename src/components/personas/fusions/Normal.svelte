<script>
    import Pair from "./Pair.svelte";
    import FusionGroup from "./Group.svelte";

    let   { recipes, ...panel } = $props();
</script>

<FusionGroup
    title="Fuse me"
    {recipes}
    listPersonas={(pair) => pair}
    isSearchable
    {...panel}
>

    {#snippet row(pair)}
        <Pair ingredients={pair} />
    {/snippet}

</FusionGroup>
