<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";
    import * as arcana from "@js/arcana/test/fixtures.js";
    import { SaveFile } from "@js/core/storage.svelte.js";
    import * as persona from "@js/persona/test/fixtures.js";

    import SocialBond from "../SocialBond.svelte";

    const { Story } = defineMeta({
        title: "socialBonds/card",
        component: SocialBond,
        render: inList,
        args: {
            arcana: arcana.fool,
            rank: 2,
            rewardPersona: persona.blackFrost,
        },
        ...defaultView(),
    });

    const inGame = (game) => {
        const page = { data: { game } };

        return { sveltekit_experimental: { state: { page } } };
    };

    const newGame = new Game();

    const gameSaved = (save) => new Game({ saveFile: new SaveFile({ save }) });

    const showingRewards = gameSaved({ show_bond_rewards: true });
    const showingAll = gameSaved({ show_all_social: true });

    const everyArcana = () => [...page.data.arcana.values()];
</script>

{#snippet inList(args)}
    <main>
        <social-bond-list>
            <SocialBond {...args} />
        </social-bond-list>
    </main>
{/snippet}

<Story name="Default" parameters={inGame(newGame)} />

<Story
    name="settings.spoilers.shouldShowBondRewards = true;"
    parameters={inGame(showingRewards)}
/>

<Story
    name="Reward with an item"
    args={{ arcana: arcana.magician, rewardPersona: persona.jackFrost }}
    parameters={inGame(showingRewards)}
/>

<Story
    name="settings.spoilers.shouldShowAllSocial = true;"
    parameters={inGame(showingAll)}
    asChild
>
    <main>
        <social-bond-list>
            <SocialBond arcana={arcana.fool} rank={2} />
            <SocialBond arcana={arcana.chariot} rank={0} />
        </social-bond-list>
    </main>
</Story>

<Story name="All Arcana" parameters={inGame(newGame)} asChild>
    <main>
        <social-bond-list>
            {#each everyArcana() as arcana (arcana.name)}
                <SocialBond {arcana} rank={0} />
            {/each}
        </social-bond-list>
    </main>
</Story>
