<script>
    let { checked = $bindable(), children, ...input } = $props();
</script>

<label>
    <name>{@render children()}</name>

    <input type="checkbox" role="switch" bind:checked {...input} />
</label>
