<script>
    import { page } from "$app/state";

    import ArcanaCard from "./ArcanaCard.svelte";

    let { persona, onclick, ...attributes } = $props();

    const { compendium } = page.data.game;

    const isRegistered = $derived(compendium.has(persona));
    const label = $derived(isRegistered ? "Registered" : "Not registered");
</script>

<ArcanaCard
    arcana={persona.arcana}
    {isRegistered}
    {label}
    role={onclick ? "group" : "img"}
    {...attributes}
>
    {#if onclick}
        <button aria-label={persona.name} {onclick}></button>
    {/if}
</ArcanaCard>
