<script>
    let { tags, places } = $props();

    const startsPlaces = (tag) => tag === places[0];
    const isPlace = (tag) => places.includes(tag);
</script>

<tags>
    {#each tags as tag}
        {#if startsPlaces(tag)}
            <places>
                {#each places as place}
                    <place data-type={place}>{place}</place>{" "}
                {/each}
            </places>{" "}
        {:else if !isPlace(tag)}
            <tag data-type={tag}>{tag}</tag>{" "}
        {/if}
    {/each}
</tags>
