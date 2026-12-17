<script>
    let { names = [], count, noun, isOpen = $bindable() } = $props();

    const counted = $derived(count === 1 ? `1 ${noun}` : `${count} ${noun}s`);
    const folded = $derived(count ? [...names, counted] : names);

    const onclick = () => (isOpen = !isOpen);
</script>

{#if folded.length}
    <button class="show-done" aria-expanded={isOpen} {onclick}>
        {isOpen ? "Hide done" : `Show done: ${folded.join(", ")}`}
    </button>
{/if}
