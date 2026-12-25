<script>
    import { ARCANA } from "@constants";

    let { tags } = $props();

    const arcanaOf = (tag) => ARCANA[tag];
</script>

<tags>
    {#each tags as tag}
        <tag data-type={tag} data-arcana={arcanaOf(tag)}>{tag}</tag>{" "}
    {/each}
</tags>
