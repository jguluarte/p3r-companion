<script>
    import { page } from "$app/state";

    import RegisterPersona from "./RegisterPersona.svelte";
    import { carried, registered } from "./copy.svelte.js";

    let {
        persona,
        canRegister = false,
        canShowDefault = false,
        isDefaultChosen = $bindable(false),
        ...attributes
    } = $props();

    const { compendium } = page.data.game;

    const isRegistered = $derived(compendium.has(persona));
    const label = $derived(isRegistered ? "Registered" : "Not registered");

    const carriedCopy = $derived(carried.get(persona));
    const isBehind = $derived(
        isRegistered && carriedCopy && registered.isBehind(carriedCopy),
    );

    const hasCopyToRegister = $derived(!isRegistered || isBehind);
    const canToggle = $derived(canShowDefault && isRegistered);
    const isPressable = $derived(
        canToggle || (canRegister && hasCopyToRegister),
    );

    let isRegistering = $state(false);

    const openPopup = () => (isRegistering = true);
    const closePopup = () => (isRegistering = false);
    const toggleDefault = () => (isDefaultChosen = !isDefaultChosen);

    const press = $derived(canToggle ? toggleDefault : openPopup);
</script>

<compendium-card
    class={[isBehind && "behind", isDefaultChosen && "default"]}
    data-arcana={persona.arcana}
    data-registered={isRegistered}
    aria-label={label}
    title={label}
    role={isPressable ? "group" : "img"}
    {...attributes}
>
    {#if isPressable}
        <button
            aria-label={persona.name}
            aria-pressed={canToggle ? isDefaultChosen : undefined}
            onclick={press}
        ></button>
    {/if}
</compendium-card>

{#if isRegistering}
    <RegisterPersona {persona} onclose={closePopup} />
{/if}
