<script>
    import { page } from "$app/state";
    import { VERSION } from "@constants";

    import RegisterPersona from "./RegisterPersona.svelte";

    let { persona, canRegister = false, versions, ...attributes } = $props();

    const { compendium } = page.data.game;

    const isRegistered = $derived(compendium.has(persona));
    const label = $derived(isRegistered ? "Registered" : "Not registered");
    const canToggle = $derived(Boolean(versions));
    const isPressable = $derived(isRegistered ? canToggle : canRegister);

    let isRegistering = $state(false);

    const openPopup = () => (isRegistering = true);
    const closePopup = () => (isRegistering = false);

    const toggleVersion = () => versions.toggle(VERSION.registered);
    const onclick = $derived(isRegistered ? toggleVersion : openPopup);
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
        <button aria-label={persona.name} {onclick}></button>
    {/if}
</compendium-card>

{#if isRegistering}
    <RegisterPersona {persona} onclose={closePopup} />
{/if}
