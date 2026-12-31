<script>
    let { step } = $props();

    const canToggle = (move) => step.has(move) || step.hasRoom;
</script>

<learned-moves>
    {#each step.moves as move (move)}
        <button
            aria-pressed={step.has(move)}
            disabled={!canToggle(move)}
            onclick={() => step.toggle(move)}
        >
            {move}
        </button>
    {/each}
</learned-moves>
