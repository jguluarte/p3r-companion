<script>
    import { MAX_RANK } from "@constants";

    let { arcana, rank } = $props();
</script>

<social-bond data-arcana={arcana.name}>
    <arcana>{arcana.name}</arcana>
    <rank>Rank {rank}/{MAX_RANK.SOCIAL}</rank>
    <character>{arcana.character}</character>
</social-bond>
