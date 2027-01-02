<script>
    import { page } from "$app/state";

    import Confirmation from "@components/Confirmation.svelte";

    let {
        persona,
        canRegister = false,
        canJoinParty = false,
        ...attributes
    } = $props();

    const { game } = page.data;
    const { compendium, party } = game;

    const isRegistered = $derived(compendium.has(persona));
    const isInParty = $derived(party.has(persona));
    const isRegisterable = $derived(canRegister && game.canRegister(persona));
    const isPressable = $derived(isRegistered ? canJoinParty : isRegisterable);

    const label = $derived.by(() => {
        if (isInParty) return "In party";
        if (isRegistered) return "Registered";

        return "Not registered";
    });

    let isRegistering = $state(false);

    const openPopup = () => (isRegistering = true);
    const closePopup = () => (isRegistering = false);

    const register = () => compendium.register(persona);

    function toggleParty() {
        if (isInParty) return party.remove(persona);

        party.add(persona);
    }

    const onclick = $derived(isRegistered ? toggleParty : openPopup);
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
        <button aria-label={persona.name} {onclick}></button>
    {/if}

    {#if isInParty}
        <party-mark></party-mark>
    {/if}
</compendium-card>

{#if isRegistering}
    <Confirmation
        prompt="Register {persona.name}?"
        answer="Register"
        onanswer={register}
        onclose={closePopup}
    />
{/if}
