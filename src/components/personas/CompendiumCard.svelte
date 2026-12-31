<script>
    import { page } from "$app/state";

    import PersonaCopies from "./PersonaCopies.svelte";

    let {
        persona,
        canRegister = false,
        canToggle = false,
        isDefaultShowing = $bindable(false),
        ...attributes
    } = $props();

    const { compendium } = page.data.game;

    const isRegistered = $derived(compendium.has(persona));
    const version = $derived(isDefaultShowing ? "Default" : "Registered");
    const label = $derived(isRegistered ? version : "Not registered");
    const isPressable = $derived(isRegistered ? canToggle : canRegister);

    let isRegistering = $state(false);

    export const openPopup = () => (isRegistering = true);
    const closePopup = () => (isRegistering = false);

    const toggleVersion = () => (isDefaultShowing = !isDefaultShowing);
    const press = $derived(isRegistered ? toggleVersion : openPopup);
</script>

<compendium-card
    class={{ default: isDefaultShowing }}
    data-arcana={persona.arcana}
    data-registered={isRegistered}
    aria-label={label}
    title={label}
    role={isPressable ? "group" : "img"}
    {...attributes}
>
    {#if isPressable}
        <button aria-label={persona.name} onclick={press}></button>
    {/if}
</compendium-card>

{#if isRegistering}
    <PersonaCopies {persona} onclose={closePopup} />
{/if}
