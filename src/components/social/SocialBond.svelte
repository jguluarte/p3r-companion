<script>
    import { page } from "$app/state";
    import { MAX_RANK } from "@constants";

    import PersonaLink from "@components/personas/PersonaLink.svelte";

    let { arcana, rank, rewardPersona } = $props();

    const { game } = page.data;
</script>

<social-bond data-arcana={arcana.name}>
    <card>
        <index aria-hidden="true"></index>
        <emblem aria-hidden="true"></emblem>
        <character>{arcana.character}</character>
        <arcana>{arcana.name}</arcana>

        <rank style:--rank={rank}>
            Rank <value>{rank}</value>/{MAX_RANK.SOCIAL}
        </rank>

        <index aria-hidden="true"></index>
    </card>

    {#if game.settings.shouldShowBondRewards}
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
</social-bond>
