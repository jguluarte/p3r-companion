<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { Game } from "@js/core/game.svelte.js";
    import { Timeline } from "@js/schedule/timeline.js";
    import { fool } from "@js/social_bond/test/fixtures.js";
    import { foolRank1, foolRank2 } from "@js/schedule/test/fixtures.js";

    import Header from "../../Header.svelte";
    import SocialPage from "../../../routes/social/+page.svelte";

    const timeline = new Timeline([]);

    const gameHaving = (completed) => {
        const log = completed.map(({ id }) => id);

        return new Game([], { log }, null, null, timeline, [fool]);
    };

    const onSocial = (game) => {
        const socialPage = { route: { id: "/social" }, data: { game } };

        return { sveltekit_experimental: { state: { page: socialPage } } };
    };

    const noBondFormed = gameHaving([]);
    const foolFormed = gameHaving([foolRank1, foolRank2]);

    const { Story } = defineMeta({
        title: "Social/SocialBondList",
        render: onItsPage,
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
