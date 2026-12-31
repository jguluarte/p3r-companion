<script>
    import { page } from "$app/state";

    import RegisterPersona from "./RegisterPersona.svelte";

    let { persona, canRegister = false, ...attributes } = $props();

    const { game } = page.data;
    const { compendium } = game;

    const isRegistered = $derived(compendium.has(persona));
    const label = $derived(isRegistered ? "Registered" : "Not registered");
    const isPressable = $derived(
        canRegister && !isRegistered && game.canRegister(persona)
    );

    let isRegistering = $state(false);

    const openPopup = () => (isRegistering = true);
    const closePopup = () => (isRegistering = false);
</script>

<compendium-card
    data-arcana={persona.arcana}
    data-registered={isRegistered}
    aria-label={label}
    title={label}
    role={isPressable ? "group" : "img"}
    {...attributes}
>
    {#if isPressable}
        <button aria-label={persona.name} onclick={openPopup}></button>
    {/if}
</compendium-card>

{#if isRegistering}
    <RegisterPersona {persona} onclose={closePopup} />
{/if}
