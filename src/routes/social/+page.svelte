<script>
    import PageTitle from "@components/PageTitle.svelte";
    import SocialBondList from "@components/social/SocialBondList.svelte";

    let { data } = $props();

    const socialBonds = $derived(data.game.formedSocialBonds);
</script>

<PageTitle name="Social" />

<section>
    <header>Social</header>

    <bonus>
        Each Persona you fuse gets bonus EXP from its Arcana's Social Bond, more
        at higher ranks
    </bonus>

    <SocialBondList {socialBonds} />
</section>
