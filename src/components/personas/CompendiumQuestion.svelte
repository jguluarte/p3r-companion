<script>
    import { onMount } from "svelte";

    let { persona, answer, onanswer, onclose } = $props();

    const id = $props.id();

    let dialog;

    const close = () => dialog.close();

    function giveAnswer() {
        onanswer();
        close();
    }

    onMount(() => dialog.showModal());
</script>

<dialog bind:this={dialog} aria-labelledby={id} {onclose}>
    <overlay role="presentation" onclick={close}></overlay>

    <compendium-question>
        <header {id}>{answer} {persona.name}?</header>

        <button onclick={close}>Cancel</button>
        <button class="answer" onclick={giveAnswer}>{answer}</button>
    </compendium-question>
</dialog>
