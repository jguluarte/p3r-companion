<script>
    import { onMount } from "svelte";
    import { page } from "$app/state";

    import { Copy, carried, registered } from "./copy.svelte.js";

    let { persona, onclose } = $props();

    const id = $props.id();
    const { compendium } = page.data.game;

    let dialog;

    const close = () => dialog.close();

    function register() {
        const copy = carried.get(persona)?.duplicate() ?? new Copy(persona);

        compendium.register(persona);
        registered.add(copy);
        close();
    }

    onMount(() => dialog.showModal());
</script>

<dialog bind:this={dialog} aria-labelledby={id} {onclose}>
    <overlay role="presentation" onclick={close}></overlay>

    <register-persona>
        <header {id}>Register {persona.name}?</header>

        <button onclick={close}>Cancel</button>
        <button class="register" onclick={register}>Register</button>
    </register-persona>
</dialog>
