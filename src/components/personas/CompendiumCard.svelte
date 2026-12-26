<script>
    import { page } from "$app/state";

    let { persona, shouldShowLabel = false, ...attributes } = $props();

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
    aria-hidden={shouldShowLabel || undefined}
    title={label}
    role="img"
    {...attributes}
></compendium-card>

{#if shouldShowLabel}
    {label}
{/if}
