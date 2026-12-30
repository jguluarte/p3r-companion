<script>
    import { page } from "$app/state";

    let { night } = $props();

    const { timeline, game } = page.data;
    const { compendium } = game;

    const neededArcana = $derived(timeline.arcanaNeededAfter(night));

    const titleCased = (arcana) =>
        arcana.replace(/\b\w/g, (letter) => letter.toUpperCase());

    const describe = (arcana, isRegistered) => {
        const status = isRegistered ? "registered" : "not registered";

        return `${titleCased(arcana)}, ${status}`;
    };
</script>

{#if neededArcana.length}
    <needed-arcana role="list" aria-label="Arcana needed next">
        {#each neededArcana as arcana (arcana)}
            {const isRegistered = $derived(compendium.hasArcana(arcana))}
            {const label = $derived(describe(arcana, isRegistered))}

            <compendium-card
                role="listitem"
                data-arcana={arcana}
                data-registered={isRegistered}
                aria-label={label}
                title={label}
            ></compendium-card>
        {/each}
    </needed-arcana>
{/if}
