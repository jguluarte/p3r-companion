<script module>
    import jsyaml from "js-yaml";
    import { expect } from "storybook/test";
    import arcanaYaml from "@data/arcana.yaml?raw";
    import scheduleYaml from "@data/schedule.yaml?raw";
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";
    import { Arcana } from "@js/arcana/arcana.js";
    import { Timeline } from "@js/schedule/timeline.js";

    import SocialPage from "../+page.svelte";
    import Layout from "@routes/+layout.svelte";
    import { setUpGame } from "@components/stories/game.js";
    import { canvasTests } from "@components/social/stories/social-bond-list.js";

    const arcana = jsyaml.load(arcanaYaml).map(Arcana.fromYAML);
    const timeline = Timeline.fromYAML(jsyaml.load(scheduleYaml));

    const { bondRankUps } = timeline;

    // `getMonth` is zero indexed (Jan ... Dec)
    const inApril = ({ date }) => date.getMonth() === 3;
    const aprilRankUps = bondRankUps.filter(inApril);

    const arcanasMet = [...new Set(bondRankUps.map(({ arcana }) => arcana))];

    const rankUpsFormingBonds = (count) => {
        const isNextBond = ({ arcana }) => arcana === arcanasMet[count];

        return bondRankUps.slice(0, bondRankUps.findIndex(isNextBond));
    };

    const setUpBonds = setUpGame({
        arcana,
        bondRankUps,
        schedule: timeline.activities,
    });

    const socialPage = { route: { id: "/social" } };

    const logOf = (rankUps) => rankUps.map(({ id }) => id);

    const oneBond = { save: { log: logOf(rankUpsFormingBonds(1)) } };
    const everyBondShown = { save: { show_all_social: true } };
    const twoBonds = { save: { log: logOf(rankUpsFormingBonds(2)) } };
    const twoBondsRewarded = {
        save: {
            log: logOf(rankUpsFormingBonds(2)),
            show_bond_rewards: true,
        },
    };
    const allMaxed = {
        save: { log: logOf(bondRankUps), show_bond_rewards: true },
    };
    const aprilBondsFormed = { save: { log: logOf(aprilRankUps) } };

    async function listPassesItsLayoutChecks({ canvasElement }) {
        await document.fonts.ready;

        const tests = canvasTests(canvasElement);

        await expect(tests).toHaveLength(arcana.length);

        for (const test of tests) {
            await expect(test.failures).toEqual([]);
        }
    }

    export { arcana, aprilBondsFormed, setUpBonds };

    const { Story } = defineMeta({
        title: "socialBonds",
        render: onItsPage,
        beforeEach: setUpBonds,
        excludeStories: ["arcana", "aprilBondsFormed", "setUpBonds"],
        ...defaultView({
            sveltekit_experimental: { state: { page: socialPage } },
        }),
    });
</script>

{#snippet onItsPage()}
    <Layout data={page.data}>
        <SocialPage data={page.data} />
    </Layout>
{/snippet}

<Story name="Empty" />

<Story name="One bond visible" parameters={oneBond} />

<Story
    name="settings.spoilers.shouldShowAllSocial = true;"
    parameters={everyBondShown}
/>

<Story name="Two bonds visible" parameters={twoBonds} />

<Story
    name="settings.spoilers.shouldShowBondRewards = true;"
    parameters={twoBondsRewarded}
/>

<Story
    name="All bonds maxed, rewards visible"
    tags={["testedOnExtraScreens"]}
    parameters={allMaxed}
    play={listPassesItsLayoutChecks}
/>

<Story name="April's bonds formed" parameters={aprilBondsFormed} />
