<script>
    let { name } = $props();

    const appName = "P3 Reload companion";
    const title = $derived(name ? `${name} · ${appName}` : appName);
</script>

<svelte:head>
    <title>{title}</title>
</svelte:head>
