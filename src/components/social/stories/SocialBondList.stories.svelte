<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { Game } from "@js/core/game.svelte.js";
    import { fool, magician } from "@js/social_bond/test/fixtures.js";
    import { blackFrost, jackFrost } from "@js/persona/test/fixtures.js";
    import {
        foolRank1,
        foolRank2,
        streetMusician,
    } from "@js/schedule/test/fixtures.js";

    import SocialBondList from "../SocialBondList.svelte";

    const { Story } = defineMeta({
        title: "Social/SocialBondList",
        component: SocialBondList,
        render: inMain,
        args: { socialBonds: [fool] },
    });

    const completed = (...activities) => {
        const log = activities.map(({ id }) => id);
        const personas = [blackFrost, jackFrost];
        const page = { data: { game: new Game(personas, { log }) } };

        return { sveltekit_experimental: { state: { page } } };
    };

    const showReward = ({ canvasElement }) =>
        canvasElement.querySelector("social-bond button").click();
</script>

{#snippet inMain(args)}
    <main>
        <SocialBondList {...args} />
    </main>
{/snippet}

<Story name="No bond formed" args={{ socialBonds: [] }} />

<Story name="The Fool" parameters={completed(foolRank1, foolRank2)} />

<Story
    name="The Fool, reward shown"
    parameters={completed(foolRank1, foolRank2)}
    play={showReward}
/>

<Story
    name="The Magician, reward with an item"
    args={{ socialBonds: [magician] }}
    parameters={completed(streetMusician)}
    play={showReward}
/>

<Story
    name="The Fool, iPhone"
    parameters={completed(foolRank1, foolRank2)}
    globals={{ viewport: { value: "iPhone" } }}
/>
