<script>
    import { page } from "$app/state";

    import Pair from "./Pair.svelte";
    import FusionGroup from "./Group.svelte";

    let   { persona, ...panel } = $props();

    const { compendium } = page.data.game;
</script>

<FusionGroup
    title="Fuse me"
    recipes={compendium.formulaFor(persona)}
    filterBy={(pair) => pair}
    {...panel}
>

    {#snippet row(pair)}
        <Pair ingredients={pair} />
    {/snippet}

</FusionGroup>
