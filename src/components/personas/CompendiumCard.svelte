<script>
    import { page } from "$app/state";

    import { VERSION } from "@constants";

    import Question from "./Question.svelte";

    let {
        persona,
        version,
        ontoggle,
        canRegister = false,
        ...attributes
    } = $props();

    const { compendium } = page.data.game;

    const isRegistered = $derived(compendium.has(persona));

    const isDefaultShown = $derived(version === VERSION.DEFAULT);
    const isPartyShown = $derived(version === VERSION.PARTY);

    const label = $derived.by(() => {
        if (!isRegistered) return "Not registered";

        return version ?? "Registered";
    });

    const isPressable = $derived(isRegistered ? ontoggle : canRegister);

    let isRegistering = $state(false);

    const register = () => compendium.register(persona);

    const askToRegister = () => (isRegistering = true);
    const closeQuestion = () => (isRegistering = false);
</script>

<compendium-card
    data-arcana={persona.arcana}
    data-registered={isRegistered && !isDefaultShown}
    data-in-party={isPartyShown}
    aria-label={label}
    title={label}
    role={isPressable ? "group" : "img"}
    {...attributes}
>
    {#if isPressable}
        <button
            aria-label={persona.name}
            onclick={isRegistered ? ontoggle : askToRegister}
        ></button>
    {/if}

    {#if isPartyShown}
        <party-mark></party-mark>
    {/if}
</compendium-card>

{#if isRegistering}
    <Question
        text="Register {persona.name}?"
        answer="Register"
        onanswer={register}
        onclose={closeQuestion}
    />
{/if}
