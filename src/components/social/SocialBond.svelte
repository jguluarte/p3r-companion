<script>
    import { page } from "$app/state";
    import { MAX_RANK } from "@constants";

    import PersonaLink from "@components/personas/PersonaLink.svelte";

    let { arcana, rank, rewardPersona } = $props();

    const { game } = page.data;
</script>

<social-bond data-arcana={arcana.name}>
    <arcana>{arcana.name}</arcana>
    <character>{arcana.character}</character>

    <rank>
        <title>Rank</title> {rank}/{MAX_RANK.SOCIAL}<pips aria-hidden="true">
            {#each { length: MAX_RANK.SOCIAL }, reached}
                <pip class:reached={reached < rank}></pip>
            {/each}
        </pips>
    </rank>

    {#if game.settings.shouldShowBondRewards}
        <reward>
            <title>Rank {MAX_RANK.SOCIAL} reward</title>

            You can fuse <PersonaLink persona={rewardPersona} />

            {#if arcana.rewardItem}
                <item>You also get the item {arcana.rewardItem}</item>
            {/if}
        </reward>
    {/if}
</social-bond>
