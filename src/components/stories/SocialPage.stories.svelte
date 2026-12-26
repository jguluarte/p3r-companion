<script module>
    import jsyaml from "js-yaml";
    import arcanaYaml from "@data/arcana.yaml?raw";
    import scheduleYaml from "@data/schedule.yaml?raw";
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { ARCANA } from "@constants";
    import { defaultView } from "@viewport";
    import { Arcana } from "@js/arcana/arcana.js";
    import { Game } from "@js/core/game.svelte.js";
    import { Timeline } from "@js/schedule/timeline.js";

    import Header from "../Header.svelte";
    import SocialPage from "../../routes/social/+page.svelte";

    const arcana = jsyaml.load(arcanaYaml).map(Arcana.fromYAML);
    const timeline = Timeline.fromYAML(jsyaml.load(scheduleYaml));

    const isFoolRankUp = (a) => a.arcana === ARCANA.fool && a.hasRankUp;
    const [foolRank1, foolRank2] = timeline.activities.filter(isFoolRankUp);

    // a Date counts its months from 0
    const april = 3;

    const inApril = ({ date }) => date.getMonth() === april;
    const aprilRankUps = timeline.bondRankUps.filter(inApril);

    const gameHaving = (completed) => {
        const game = new Game({
            arcana,
            bondRankUps: timeline.bondRankUps,
            schedule: timeline.activities,
        });

        completed.forEach((line) => game.activities.complete(line));

        return game;
    };

    const onSocial = (game) => {
        const socialPage = { route: { id: "/social" }, data: { game } };

        return { sveltekit_experimental: { state: { page: socialPage } } };
    };

    const noBondFormed = gameHaving([]);
    const foolFormed = gameHaving([foolRank1, foolRank2]);
    const aprilBondsFormed = gameHaving(aprilRankUps);

    const { Story } = defineMeta({
        title: "Social page",
        render: onItsPage,
        ...defaultView(),
    });
</script>

{#snippet onItsPage()}
    <Header game={page.data.game} showActiveSchedule={() => {}} />

    <main>
        <SocialPage data={page.data} />
    </main>
{/snippet}

<Story name="No bond formed" parameters={onSocial(noBondFormed)} />

<Story name="The Fool" parameters={onSocial(foolFormed)} />

<Story name="April's bonds" parameters={onSocial(aprilBondsFormed)} />
