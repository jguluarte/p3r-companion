<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { MAX_RANK } from "@constants";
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

    // FIXME(#237 review): `hidingItsCharacter` still reads backwards. Name it
    // `arcanaHiddenCharacter`
    const hidingItsCharacter = ({ name }) => ({ name, character: "A friend" });
    const eachRankInTurn = (index) => (index % MAX_RANK.SOCIAL) + 1;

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

<Story name="Every Arcana" parameters={inGame(newGame)} asChild>
    <main>
        <social-bond-list>
            {#each everyArcana() as arcana, index (arcana.name)}
                <SocialBond
                    arcana={hidingItsCharacter(arcana)}
                    rank={eachRankInTurn(index)}
                />
            {/each}
        </social-bond-list>
    </main>
</Story>
