<script>
    import { MAX_LEVEL } from "@constants";

    let { step, onfilled } = $props();

    const digits = [..."1234567890"];
    const mostDigits = String(MAX_LEVEL).length;

    // svelte-ignore state_referenced_locally
    const valueBefore = step.value;

    let typed = $state("");

    function type(digit) {
        const value = Number(typed + digit);

        if (value === 0) return;

        typed += digit;
        step.value = value;

        if (typed.length === mostDigits) onfilled();
    }

    function erase() {
        typed = typed.slice(0, -1);

        step.value = typed ? Number(typed) : valueBefore;
    }

    function pressKey({ key, metaKey, ctrlKey }) {
        if (metaKey || ctrlKey) return;

        if (digits.includes(key)) type(key);
        if (key === "Backspace") erase();
    }

    const keepFocus = (event) => event.preventDefault();
</script>

<svelte:window onkeydown={pressKey} />

<!-- A clicked key takes no focus, so Enter still moves on to the next step -->
<number-pad role="group" aria-label="Number pad" onmousedown={keepFocus}>
    {#each digits as digit (digit)}
        <button onclick={() => type(digit)}>{digit}</button>
    {/each}

    <button class="erase" aria-label="Erase" disabled={!typed} onclick={erase}>
        ⌫
    </button>
</number-pad>
