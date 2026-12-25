<script>
    import { page } from "$app/state";

    let { persona, ...attributes } = $props();

    const { compendium } = page.data.game;

    const isRegistered = $derived(compendium.has(persona));
    const label = $derived(isRegistered ? "Registered" : "Not registered");
</script>

<compendium-card
    data-arcana={persona.arcana}
    data-registered={isRegistered}
    aria-label={label}
    title={label}
    role="img"
    {...attributes}
></compendium-card>
