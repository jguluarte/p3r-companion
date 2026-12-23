<script>
    let { tags } = $props();
</script>

<tags>
    {#each tags as tag}
        <tag data-type={tag}>{tag}</tag>{" "}
    {/each}
</tags>
