<script>
    import { page } from "$app/state";

    import Pair from "./Pair.svelte";
    import FusionGroup from "./Group.svelte";

    let   { recipes, ...panel } = $props();

    const { game } = page.data;
</script>

<FusionGroup
    title="Fuse me"
    {recipes}
    listPersonas={(pair) => pair}
    levelFilter={(pair) => pair.every(game.canFuseWith)}
    isSearchable
    {...panel}
>

    {#snippet row(pair)}
        <Pair ingredients={pair} />
    {/snippet}

</FusionGroup>
