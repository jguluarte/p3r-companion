<script>
    import { page } from "$app/state";

    import { VERSION } from "@constants";
    import { LongPress } from "@js/long_press.js";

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
    const isCompendiumShown = $derived(version === VERSION.COMPENDIUM);
    const isPartyShown = $derived(version === VERSION.PARTY);

    const label = $derived.by(() => {
        if (!isRegistered) return "Not registered";

        return version ?? "Registered";
    });

    const isPressable = $derived(isRegistered ? ontoggle : canRegister);

    let isRegistering = $state(false);
    let isUnregistering = $state(false);

    const register = () => compendium.register(persona);
    const unregister = () => compendium.unregister(persona);

    const askToRegister = () => (isRegistering = true);

    function askToUnregister() {
        if (!isCompendiumShown) return;

        isUnregistering = compendium.canUnregister(persona);
    }

    function askOnDelete({ key }) {
        if (["Delete", "Backspace"].includes(key)) askToUnregister();
    }

    function closeQuestion() {
        isRegistering = false;
        isUnregistering = false;
    }

    const longPress = new LongPress(askToUnregister);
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
            aria-keyshortcuts={isCompendiumShown ? "Delete Backspace" : null}
            onclick={isRegistered ? ontoggle : askToRegister}
            onkeydown={askOnDelete}
            {@attach isRegistered && longPress.listen}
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

{#if isUnregistering}
    <Question
        text="Un-register {persona.name}?"
        answer="Un-register"
        onanswer={unregister}
        onclose={closeQuestion}
    />
{/if}
