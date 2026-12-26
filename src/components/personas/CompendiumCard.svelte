<script>
    import { page } from "$app/state";

    let { persona, showLabel = false, ...attributes } = $props();

    const { compendium } = page.data.game;

    const isRegistered = $derived(compendium.has(persona));
    const label = $derived(isRegistered ? "Registered" : "Not registered");
</script>

<!-- beside its label in words the card says nothing more, so it is left out
     of what is read aloud -->
<compendium-card
    data-arcana={persona.arcana}
    data-registered={isRegistered}
    aria-label={label}
    aria-hidden={showLabel || undefined}
    title={label}
    role="img"
    {...attributes}
></compendium-card>

<!-- FIXME(#237 review): "What is this?" A reader can't tell what the words
     printed after the card are, or why they only show with `showLabel` -->
{#if showLabel}
    {label}
{/if}
