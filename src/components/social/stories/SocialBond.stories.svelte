<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { ARCANA, MAX_RANK } from "@constants";
    import { defaultView } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";
    import * as arcana from "@js/arcana/test/fixtures.js";
    import { SaveFile } from "@js/core/storage.svelte.js";
    import * as persona from "@js/persona/test/fixtures.js";

    import SocialBond from "../SocialBond.svelte";

    const { Story } = defineMeta({
        title: "Social/SocialBond",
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

    const saveFile = new SaveFile({ save: { show_bond_rewards: true } });
    const showingRewards = new Game({ saveFile });

    // the Arcana as it is, its bond with nobody the game names
    const withAFriend = ({ name }) => ({ name, character: "A friend" });
    const rankOfCard = (index) => (index % MAX_RANK.SOCIAL) + 1;

    // a reward the game doesn't give, so no story names a real one
    const madeUpPersona = { name: "Made-up One" };
    const withAReward = (arcana) => ({
        ...withAFriend(arcana),
        rewardItem: "Made-up Item",
    });

    // The widest of each line a card prints: the Arcana with the widest
    // name, and made-up names as long as the game's longest
    const widestLines = {
        name: ARCANA["hanged man"],
        character: "A neighbor",
        rewardItem: "Made-up Item Two",
    };

    const everyArcana = () => [...page.data.arcana.values()];
</script>

{#snippet inList(args)}
    <main>
        <social-bond-list>
            <SocialBond {...args} />
        </social-bond-list>
    </main>
{/snippet}

<Story name="Reward hidden" parameters={inGame(newGame)} />

<Story name="Reward shown" parameters={inGame(showingRewards)} />

<Story
    name="Reward with an item"
    args={{ arcana: arcana.magician, rewardPersona: persona.jackFrost }}
    parameters={inGame(showingRewards)}
/>

<Story
    name="Widest lines"
    args={{ arcana: widestLines, rank: 7, rewardPersona: madeUpPersona }}
    parameters={inGame(showingRewards)}
/>

<Story name="Every Arcana" parameters={inGame(newGame)} asChild>
    <main>
        <social-bond-list>
            {#each everyArcana() as arcana, index (arcana.name)}
                <SocialBond
                    arcana={withAFriend(arcana)}
                    rank={rankOfCard(index)}
                />
            {/each}
        </social-bond-list>
    </main>
</Story>

<Story
    name="Every Arcana with a reward"
    parameters={inGame(showingRewards)}
    asChild
>
    <main>
        <social-bond-list>
            {#each everyArcana() as arcana, index (arcana.name)}
                <SocialBond
                    arcana={withAReward(arcana)}
                    rank={rankOfCard(index)}
                    rewardPersona={madeUpPersona}
                />
            {/each}
        </social-bond-list>
    </main>
</Story>
