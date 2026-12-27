<script>
    import { LOCATION } from "@constants";

    let { tags } = $props();
</script>

<tags>
    {#each tags as tag (tag)}
        <tag data-type={tag} class:location={tag in LOCATION}>{tag}</tag>{" "}
    {/each}
</tags>
