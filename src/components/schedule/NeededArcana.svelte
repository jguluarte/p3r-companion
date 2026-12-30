<script>
    import { page } from "$app/state";

    import ArcanaCard from "@components/personas/ArcanaCard.svelte";

    let { night } = $props();

    const { timeline, game } = page.data;
    const { compendium } = game;

    const neededArcana = $derived(timeline.arcanaNeededAfter(night));
</script>

{#if neededArcana.length}
    <needed-arcana role="list" aria-label="Arcana needed next">
        {#each neededArcana as arcana (arcana)}
            {const isRegistered = $derived(compendium.hasArcana(arcana))}
            {const status = $derived(
                isRegistered ? "Registered" : "Not registered",
            )}
            {const label = $derived(`${status}: ${arcana}`)}

            <ArcanaCard role="listitem" {arcana} {isRegistered} {label} />
        {/each}
    </needed-arcana>
{/if}
