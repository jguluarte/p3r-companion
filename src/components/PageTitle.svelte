<script>
    let { name } = $props();
    let title = "P3 Reload companion";

    if (name) {
        title = `${name} · ${title}`;
    }
</script>

<svelte:head>
    <title>{title}</title>
</svelte:head>
