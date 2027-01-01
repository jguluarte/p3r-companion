<script>
    import { onMount } from "svelte";

    import { beforeNavigate } from "$app/navigation";

    let { text, answer, onanswer, onclose } = $props();

    const id = $props.id();

    let dialog;

    const close = () => dialog.close();

    function giveAnswer() {
        onanswer();
        close();
    }

    onMount(() => dialog.showModal());
    beforeNavigate(close);
</script>

<dialog bind:this={dialog} aria-labelledby={id} {onclose}>
    <overlay role="presentation" onclick={close}></overlay>

    <question>
        <header {id}>{text}</header>

        <button onclick={close}>Cancel</button>
        <button class="answer" onclick={giveAnswer}>{answer}</button>
    </question>
</dialog>
