<script>
    let { persona, copy } = $props();

    const level = $derived((copy ?? persona).level);
</script>

<level>
    Level <value class={[copy?.hasEnteredLevel && "entered"]}>{level}</value>

    {#if copy}
        <button
            aria-label="Lower its level"
            disabled={!copy.canLowerLevel}
            onclick={copy.lowerLevel}
        ></button>

        <button
            aria-label="Raise its level"
            disabled={!copy.canRaiseLevel}
            onclick={copy.raiseLevel}
        ></button>
    {/if}
</level>
