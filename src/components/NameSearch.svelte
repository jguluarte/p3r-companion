<script>
    let { filter } = $props();
</script>

<search-field>
    <input
        type="search"
        placeholder="Filter by name"
        bind:value={filter.text}
    />
</search-field>
