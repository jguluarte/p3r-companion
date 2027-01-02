<script>
    import { onMount } from "svelte";

    import { beforeNavigate } from "$app/navigation";

    let { prompt, answer, onanswer, onclose } = $props();

    const id = $props.id();

    let dialog;

    const close = () => dialog.close();

    function confirm() {
        onanswer();
        close();
    }

    onMount(() => dialog.showModal());
    beforeNavigate(close);
</script>

<dialog bind:this={dialog} aria-labelledby={id} {onclose}>
    <overlay role="presentation" onclick={close}></overlay>

    <confirmation>
        <header {id}>{prompt}</header>

        <button onclick={close}>Cancel</button>
        <button class="answer" onclick={confirm}>{answer}</button>
    </confirmation>
</dialog>
