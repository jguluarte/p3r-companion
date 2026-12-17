<script>
    import HowToMakeIt from "@components/HowToMakeIt.svelte";

    let { persona, fusions } = $props();

    const making = $derived(fusions.making(persona));

    const sourcesDisagree = $derived(
        making.some((fusion) => fusion.sourcesDisagree),
    );
</script>

<persona-fusions role="region" aria-label="Fusions">
    <HowToMakeIt fusions={making} />

    {#if sourcesDisagree}
        <p>
            <unsure>?</unsure>
            Sources disagree on this result. Check it in game.
        </p>
    {/if}
</persona-fusions>
