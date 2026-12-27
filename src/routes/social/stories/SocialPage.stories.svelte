<script module>
    import jsyaml from "js-yaml";
    import arcanaYaml from "@data/arcana.yaml?raw";
    import scheduleYaml from "@data/schedule.yaml?raw";
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";
    import { Arcana } from "@js/arcana/arcana.js";
    import { Game } from "@js/core/game.svelte.js";
    import { Timeline } from "@js/schedule/timeline.js";
    import { SaveFile } from "@js/core/storage.svelte.js";

    import SocialPage from "../+page.svelte";
    import Layout from "@routes/+layout.svelte";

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

    function loadGame({ parameters }) {
        const { data } = parameters.sveltekit_experimental.state.page;
        const { completed = [], save } = parameters;

        data.game = new Game({
            arcana,
            bondRankUps,
            schedule: timeline.activities,
            saveFile: new SaveFile({ save }),
        });

        completed.forEach((line) => data.game.activities.complete(line));
    }

    const socialPage = { route: { id: "/social" } };

    const showingAll = { show_all_social: true };
    const showingRewards = { show_bond_rewards: true };

    const oneBond = { completed: rankUpsFormingBonds(1) };
    const everyBondShown = { save: showingAll };
    const twoBonds = { completed: rankUpsFormingBonds(2) };
    const twoBondsRewarded = {
        completed: rankUpsFormingBonds(2),
        save: showingRewards,
    };
    const allMaxed = { completed: bondRankUps, save: showingRewards };
    const aprilBondsFormed = { completed: aprilRankUps };

    export { arcana, aprilBondsFormed, loadGame };

    const { Story } = defineMeta({
        title: "socialBonds",
        render: onItsPage,
        beforeEach: loadGame,
        excludeStories: ["arcana", "aprilBondsFormed", "loadGame"],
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

<Story name="All bonds maxed, rewards visible" parameters={allMaxed} />

<Story name="April's bonds formed" parameters={aprilBondsFormed} />
