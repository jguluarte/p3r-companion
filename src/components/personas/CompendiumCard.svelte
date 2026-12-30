<script>
    import { page } from "$app/state";

    import RegisterPersona from "./RegisterPersona.svelte";

    let { persona, allowRegistering = false, ...attributes } = $props();

    const { compendium } = page.data.game;

    const isRegistered = $derived(compendium.has(persona));
    const isPressable = $derived(allowRegistering && !isRegistered);
    const label = $derived(isRegistered ? "Registered" : "Not registered");

    let card;
    let registerButton = $state();
    let isRegistering = $state(false);

    const openPopup = () => (isRegistering = true);

    function closePopup() {
        isRegistering = false;

        const nextFocus = isRegistered ? card : registerButton;
        nextFocus.focus({ preventScroll: true });
    }
</script>

{#if isRegistering}
    <RegisterPersona {persona} onclose={closePopup} />
{/if}

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<compendium-card
    bind:this={card}
    data-arcana={persona.arcana}
    data-registered={isRegistered}
    aria-label={label}
    title={label}
    role={isPressable ? "group" : "img"}
    tabindex={allowRegistering ? -1 : undefined}
    {...attributes}
>
    {#if isPressable}
        <button
            bind:this={registerButton}
            aria-label="Register {persona.name}"
            onclick={openPopup}
        ></button>
    {/if}
</compendium-card>
