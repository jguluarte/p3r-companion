<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";
    import * as arcana from "@js/arcana/test/fixtures.js";
    import { MajorArcana } from "@js/arcana/arcana.svelte.js";
    import {
        raw,
        foolRank1,
        foolRank2,
        timelineOf,
    } from "@js/schedule/test/fixtures.js";

    import Header from "../Header.svelte";
    import SocialPage from "../../routes/social/+page.svelte";

    const timeline = timelineOf(raw.foolRank1, raw.foolRank2);
    const majorArcana = new MajorArcana([arcana.fool]);

    const dataHaving = (completed) => {
        const game = new Game([]);

        completed.forEach((line) => game.activities.complete(line));

        return { game, timeline, majorArcana };
    };

    const onSocial = (data) => {
        const socialPage = { route: { id: "/social" }, data };

        return { sveltekit_experimental: { state: { page: socialPage } } };
    };

    const noBondFormed = dataHaving([]);
    const foolFormed = dataHaving([foolRank1, foolRank2]);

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
