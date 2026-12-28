<script>
    let { checked = $bindable(), children, ...input } = $props();
</script>

<label>
    {@render children()}

    <input type="checkbox" role="switch" bind:checked {...input} />
</label>
