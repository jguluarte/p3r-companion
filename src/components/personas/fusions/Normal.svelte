<script>
    import { page } from "$app/state";

    import Pair from "./Pair.svelte";
    import FusionGroup from "./Group.svelte";

    let   { persona, ...panel } = $props();

    const { game } = page.data;
</script>

<FusionGroup
    title="Fuse me"
    recipes={game.availableFormulaFor(persona)}
    filterBy={(pair) => pair}
    {...panel}
>

    {#snippet row(pair)}
        <Pair ingredients={pair} />
    {/snippet}

</FusionGroup>
