<script>
    import { onMount } from "svelte";
    import { page } from "$app/state";

    import { Copy } from "@js/persona/copy.svelte.js";

    import CopyFields from "./CopyFields.svelte";

    let { persona, onclose } = $props();

    const id = $props.id();
    const { compendium } = page.data.game;
    const { registered, carried } = page.data.copies;

    let dialog;

    const registeredCopy = $derived(registered.get(persona.name));
    const carriedCopy = $derived(carried.get(persona.name));

    let chosen = $derived(carriedCopy ? carried : registered);
    const copy = $derived(chosen.get(persona.name));

    const close = () => dialog.close();

    function register() {
        compendium.register(persona);
        registered.set(persona.name, new Copy(persona));

        chosen = registered;
    }

    function registerCarried() {
        registered.set(persona.name, carriedCopy.duplicate());
    }

    const carry = () => carried.set(persona.name, new Copy(persona));
    const stopCarrying = () => carried.delete(persona.name);

    onMount(() => dialog.showModal());
</script>

{#snippet tab(copies, title, nothingEntered)}
    {const { isDefault, level } = $derived(copies.get(persona.name))}

    <button aria-pressed={chosen === copies} onclick={() => (chosen = copies)}>
        {title}
        <entered>{isDefault ? nothingEntered : `Level ${level}`}</entered>
    </button>
{/snippet}

<dialog bind:this={dialog} aria-labelledby={id} {onclose}>
    <overlay role="presentation" onclick={close}></overlay>

    <!-- iOS Safari shows no pressed button without a touch listener -->
    <persona-copies ontouchstart={() => {}}>
        <header {id}>{persona.name}</header>

        {#if registeredCopy}
            {@render tab(registered, "Registered", "As it comes")}
        {:else}
            <button class="answer" onclick={register}>
                Register
                <entered>As it comes</entered>
            </button>
        {/if}

        {#if carriedCopy}
            {@render tab(carried, "Carried", "Fresh")}
        {:else}
            <button class="answer" onclick={carry}>
                Carry
                <entered>Fresh</entered>
            </button>
        {/if}

        {#if copy}
            <copy>
                {#if chosen === carried}
                    <button class="shortcut" onclick={stopCarrying}>
                        Stop carrying
                    </button>
                {:else if carriedCopy && !copy.matches(carriedCopy)}
                    <button class="shortcut" onclick={registerCarried}>
                        Same as the carried copy
                    </button>
                {/if}

                <CopyFields {copy} />
            </copy>
        {/if}

        <button class="done" onclick={close}>Done</button>
    </persona-copies>
</dialog>
