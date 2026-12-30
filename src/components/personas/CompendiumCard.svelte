<script>
    import { page } from "$app/state";

    let { persona, onclick, ...attributes } = $props();

    const { compendium } = page.data.game;

    const isRegistered = $derived(compendium.has(persona));
    const label = $derived(isRegistered ? "Registered" : "Not registered");
</script>

<compendium-card
    data-arcana={persona.arcana}
    data-registered={isRegistered}
    aria-label={label}
    title={label}
    role={onclick ? "group" : "img"}
    {...attributes}
>
    {#if onclick}
        <button aria-label={persona.name} {onclick}></button>
    {/if}
</compendium-card>
