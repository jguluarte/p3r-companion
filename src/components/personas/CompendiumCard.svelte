<script>
    import { page } from "$app/state";

    import RegisterPersona from "./RegisterPersona.svelte";

    let {
        persona,
        canRegister = false,
        canJoinParty = false,
        ...attributes
    } = $props();

    const { compendium, party } = page.data.game;

    const isRegistered = $derived(compendium.has(persona));
    const isInParty = $derived(party.has(persona));

    const label = $derived.by(() => {
        if (isInParty) return "In party";

        return isRegistered ? "Registered" : "Not registered";
    });

    const isPressable = $derived(isRegistered ? canJoinParty : canRegister);

    let isRegistering = $state(false);

    const openPopup = () => (isRegistering = true);
    const closePopup = () => (isRegistering = false);

    function press() {
        if (!isRegistered) return openPopup();
        if (isInParty) return party.remove(persona);

        party.add(persona);
    }
</script>

<compendium-card
    data-arcana={persona.arcana}
    data-registered={isRegistered}
    data-in-party={isInParty}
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
    <RegisterPersona {persona} onclose={closePopup} />
{/if}
