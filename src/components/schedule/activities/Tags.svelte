<script>
    let { tags, places = [] } = $props();
</script>

<tags>
    {#each tags as tag}
        <tag data-type={tag} class:place={places.includes(tag)}>{tag}</tag>{" "}
    {/each}
</tags>
