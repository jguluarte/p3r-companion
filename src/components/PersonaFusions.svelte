<script>
    import HowToMakeIt from "@components/HowToMakeIt.svelte";
    import WhatItCanBecome from "@components/WhatItCanBecome.svelte";
    import { title as makingTitle } from "@components/HowToMakeIt.svelte";
    import { title as usingTitle } from "@components/WhatItCanBecome.svelte";

    let { persona, fusions } = $props();

    const making = $derived(fusions.making(persona));
    const using = $derived(fusions.using(persona));

    const sourcesDisagree = $derived(
        [...making, ...using].some((fusion) => fusion.sourcesDisagree),
    );

    let isMakingShown = $state(true);

    const showMaking = () => (isMakingShown = true);
    const showUsing = () => (isMakingShown = false);
</script>

<persona-fusions role="region" aria-label="Fusions">
    <tabs>
        <button aria-pressed={isMakingShown} onclick={showMaking}>
            {makingTitle} <count>{making.length}</count>
        </button>

        <button aria-pressed={!isMakingShown} onclick={showUsing}>
            {usingTitle} <count>{using.length}</count>
        </button>
    </tabs>

    <panel class:shown={isMakingShown}>
        <HowToMakeIt fusions={making} />
    </panel>

    <panel class:shown={!isMakingShown}>
        <WhatItCanBecome {persona} fusions={using} />
    </panel>

    {#if sourcesDisagree}
        <p>
            <unsure>?</unsure>
            Sources disagree on this result. Check it in game.
        </p>
    {/if}
</persona-fusions>
