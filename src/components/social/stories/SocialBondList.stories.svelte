<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { Game } from "@js/core/game.svelte.js";
    import { fool } from "@js/social_bond/test/fixtures.js";
    import { foolRank1, foolRank2 } from "@js/schedule/test/fixtures.js";

    import Header from "../../Header.svelte";
    import SocialBondList from "../SocialBondList.svelte";

    const log = [foolRank1.id, foolRank2.id];

    const game = new Game([], { log });
    const page = { route: { id: "/social" }, data: { game } };

    const { Story } = defineMeta({
        title: "Social/SocialBondList",
        component: SocialBondList,
        render: onItsPage,
        args: { socialBonds: [fool] },
        parameters: { sveltekit_experimental: { state: { page } } },
    });
</script>

{#snippet onItsPage(args)}
    <Header {game} showActiveSchedule={() => {}} />

    <main>
        <SocialBondList {...args} />
    </main>
{/snippet}

<Story name="No bond formed" args={{ socialBonds: [] }} />

<Story name="The Fool" />
