<script>
    import { LOCATION } from "@constants";

    let { tags } = $props();
</script>

<tags>
    {#each tags as tag (tag)}
        <tag data-type={tag} class={[tag in LOCATION && "location"]}>{tag}</tag>
    {/each}
</tags>
