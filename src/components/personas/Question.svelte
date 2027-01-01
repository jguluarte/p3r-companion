<script>
    import { onMount } from "svelte";

    let { text, answer, onanswer, onclose } = $props();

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

    <question>
        <header {id}>{text}</header>

        <button onclick={close}>Cancel</button>
        <button class="answer" onclick={giveAnswer}>{answer}</button>
    </question>
</dialog>
