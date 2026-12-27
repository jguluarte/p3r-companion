<script>
    import { page } from "$app/state";
    import { MAX_RANK } from "@constants";

    import PersonaLink from "@components/personas/PersonaLink.svelte";

    let { arcana, rank, rewardPersona } = $props();

    const { settings } = page.data.game;

    const shouldShowCharacter = $derived(
        rank > 0 || settings.spoilers.shouldShowAllSocial,
    );
</script>

<social-bond data-arcana={arcana.name}>
    <index aria-hidden="true"></index>
    <emblem aria-hidden="true"></emblem>

    <arcana>{arcana.name}</arcana>
    <character>
        {#if shouldShowCharacter}
            {arcana.character}
        {:else}
            <spoiler aria-hidden="true">{arcana.character}</spoiler>
            <stand-in>Not met yet</stand-in>
        {/if}
    </character>

    <rank data-rank={rank}>
        <title>Rank</title> <value>{rank}</value>/{MAX_RANK.SOCIAL}
    </rank>

    {#if settings.spoilers.shouldShowBondRewards}
        <reward>
            <title>Rank {MAX_RANK.SOCIAL} reward</title>

            You can fuse <PersonaLink persona={rewardPersona} />

            {#if arcana.rewardItem}
                <item>
                    You also get the item <name>{arcana.rewardItem}</name>
                </item>
            {/if}
        </reward>
    {/if}

    <index aria-hidden="true"></index>
</social-bond>
