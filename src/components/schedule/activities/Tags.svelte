<script>
    let { tags, places } = $props();

    const isPlace = (tag) => places.includes(tag);
</script>

<tags>
    {#each tags as tag}
        {#if isPlace(tag)}
            <place data-type={tag}>{tag}</place>{" "}
        {:else}
            <tag data-type={tag}>{tag}</tag>{" "}
        {/if}
    {/each}
</tags>
