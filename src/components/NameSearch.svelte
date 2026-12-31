<script>
    let { filter, placeholder = "Filter by name" } = $props();
</script>

<search-field>
    <input type="search" {placeholder} bind:value={filter.text} />
</search-field>
