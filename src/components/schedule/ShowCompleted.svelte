<script>
    let { count, isExpanded, onclick } = $props();

    const text = $derived(
        isExpanded ? "Hide completed"
                   : `Show completed (${count})`
    );
</script>

<button aria-expanded={isExpanded} {onclick}>{text}</button>
