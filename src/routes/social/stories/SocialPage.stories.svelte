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

    const gameHaving = (completed, save) => {
        const game = new Game({
            arcana,
            bondRankUps,
            schedule: timeline.activities,
            saveFile: new SaveFile({ save }),
        });

        completed.forEach((line) => game.activities.complete(line));

        return game;
    };

    const onSocial = (game) => {
        const socialPage = { route: { id: "/social" }, data: { game } };

        return { sveltekit_experimental: { state: { page: socialPage } } };
    };

    const showingAll = { show_all_social: true };
    const showingRewards = { show_bond_rewards: true };

    const empty = gameHaving([]);
    const oneBond = gameHaving(rankUpsFormingBonds(1));
    const everyBondShown = gameHaving([], showingAll);
    const twoBonds = gameHaving(rankUpsFormingBonds(2));
    const twoBondsRewarded = gameHaving(rankUpsFormingBonds(2), showingRewards);
    const allMaxed = gameHaving(bondRankUps, showingRewards);
    const aprilBondsFormed = gameHaving(aprilRankUps);

    export { arcana, aprilBondsFormed };

    const { Story } = defineMeta({
        title: "socialBonds",
        render: onItsPage,
        excludeStories: ["arcana", "aprilBondsFormed"],
        ...defaultView(),
    });
</script>

{#snippet onItsPage()}
    <Layout data={page.data}>
        <SocialPage data={page.data} />
    </Layout>
{/snippet}

<Story name="Empty" parameters={onSocial(empty)} />

<Story name="One bond visible" parameters={onSocial(oneBond)} />

<Story
    name="settings.spoilers.shouldShowAllSocial = true;"
    parameters={onSocial(everyBondShown)}
/>

<Story name="Two bonds visible" parameters={onSocial(twoBonds)} />

<Story
    name="settings.spoilers.shouldShowBondRewards = true;"
    parameters={onSocial(twoBondsRewarded)}
/>

<Story
    name="All bonds maxed, rewards visible"
    parameters={onSocial(allMaxed)}
/>

<Story name="April's bonds formed" parameters={onSocial(aprilBondsFormed)} />
