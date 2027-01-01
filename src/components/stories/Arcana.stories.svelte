<script module>
    import { defineMeta } from "@storybook/sveltekit";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";
    import { ARCANA, ACTIVITY_TYPES } from "@constants";
    import { createDay } from "@js/schedule/test/fixtures.js";

    import Day from "@components/schedule/Day.svelte";
    import SocialBond from "@components/social/SocialBond.svelte";

    const { Story } = defineMeta({
        title: "arcana",
        ...defaultView(),
    });

    const dull = [ARCANA.hermit, ARCANA.death, ARCANA.justice];
    const bright = [ARCANA.sun, ARCANA.fool, ARCANA.chariot];
    const arcanas = [...dull, ...bright];

    const createRankUp = (arcana) => ({
        type: ACTIVITY_TYPES.SOCIAL,
        arcana,
        rank: 1,
        text: "A Social Link event",
    });

    const rankUps = createDay(...arcanas.map(createRankUp));
</script>

<Story name="color: var(--arcana-color);" asChild>
    <main>
        <month>
            <Day day={rankUps} />
        </month>

        <social-bond-list>
            {#each arcanas as arcana (arcana)}
                <SocialBond arcana={page.data.arcana.get(arcana)} rank={0} />
            {/each}
        </social-bond-list>
    </main>
</Story>
