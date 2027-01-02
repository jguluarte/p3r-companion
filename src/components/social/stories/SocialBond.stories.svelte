<script module>
    import { defineMeta } from "@storybook/sveltekit";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";
    import * as arcana from "@js/arcana/test/fixtures.js";
    import * as persona from "@js/persona/test/fixtures.js";

    import SocialBond from "../SocialBond.svelte";
    import {
        arcana as everyArcana,
        aprilBondsFormed,
        prepareBonds,
    } from "@routes/social/stories/SocialPage.stories.svelte";

    const arcanaByName = Object.fromEntries(
        everyArcana.map((arcana) => [arcana.name, arcana]),
    );

    const { Story } = defineMeta({
        title: "socialBonds/card",
        component: SocialBond,
        render: renderBond,
        beforeEach: prepareBonds,
        args: {
            arcana: "fool",
            rank: 2,
            rewardPersona: persona.blackFrost,
        },
        argTypes: {
            arcana: {
                control: "select",
                options: Object.keys(arcanaByName),
                mapping: arcanaByName,
            },
        },
        ...defaultView(),
    });

    const showingRewards = { save: { show_bond_rewards: true } };
    const showingAll = { save: { show_all_social: true } };

    const withoutRankControl = { rank: { table: { disable: true } } };
</script>

{#snippet renderBondAtGameRank(args)}
    {const rank = $derived(page.data.game.bond(args.arcana.name))}

    {@render renderBond({ ...args, rank })}
{/snippet}

{#snippet renderBond(args)}
    <main>
        <social-bond-list>
            <SocialBond {...args} />
        </social-bond-list>
    </main>
{/snippet}

<Story
    name="settings.spoilers.shouldShowBondRewards = false;"
    template={renderBondAtGameRank}
    argTypes={withoutRankControl}
    parameters={aprilBondsFormed}
/>

<Story
    name="settings.spoilers.shouldShowBondRewards = true;"
    parameters={showingRewards}
/>

<Story
    name="Reward with an item"
    args={{ arcana: arcana.magician, rewardPersona: persona.jackFrost }}
    parameters={showingRewards}
/>

<Story
    name="settings.spoilers.shouldShowAllSocial = true;"
    parameters={showingAll}
    asChild
>
    <main>
        <social-bond-list>
            <SocialBond arcana={arcana.fool} rank={2} />
            <SocialBond arcana={arcana.chariot} rank={0} />
        </social-bond-list>
    </main>
</Story>
