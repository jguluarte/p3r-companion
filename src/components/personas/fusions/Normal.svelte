<script>
    import { page } from "$app/state";

    import Pair from "./Pair.svelte";
    import FusionGroup from "./Group.svelte";

    let   { persona, ...panel } = $props();

    const { game } = page.data;
    const { compendium } = game;
</script>

<FusionGroup
    title="Fuse me"
    recipes={compendium.formulaFor(persona).filter(game.areAvailable)}
    filterBy={(pair) => pair}
    {...panel}
>

    {#snippet row(pair)}
        <Pair ingredients={pair} />
    {/snippet}

</FusionGroup>
