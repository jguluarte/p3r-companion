<script module>
    import { defineMeta } from "@storybook/sveltekit";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";
    import * as arcana from "@js/arcana/test/fixtures.js";
    import * as persona from "@js/persona/test/fixtures.js";

    import SocialBond from "@components/social/SocialBond.svelte";
    import PersonaDetail from "@components/personas/PersonaDetail.svelte";
    import {
        loadGame,
        personaPage,
    } from "@components/personas/stories/PersonaDetail.stories.svelte";

    const { rewardItem } = arcana.magician;
    const chariotWithItem = { ...arcana.chariot, rewardItem };

    const slider = (name, card, max) => ({
        name,
        control: { type: "range", min: 0, max, step: 1 },
        table: { category: card },
    });

    const formatPlacement = ({ left, top, size, opacity }) =>
        `left ${left}%, top ${top}%, size ${size}px, opacity ${opacity}%`;

    const { Story } = defineMeta({
        title: "arcanaNumeral",
        tags: ["!test"],
        render: renderCards,
        beforeEach: loadGame,
        globals: { viewport: { value: "computer" } },
        args: {
            socialLeft: 26,
            socialTop: 18,
            socialSize: 80,
            socialOpacity: 12,
            shouldShowBondRewards: false,

            personaLeft: 34,
            personaTop: 42,
            personaSize: 110,
            personaOpacity: 12,
        },
        argTypes: {
            socialLeft: slider("Left (%)", "Social card", 100),
            socialTop: slider("Top (%)", "Social card", 100),
            socialSize: slider("Size (px)", "Social card", 400),
            socialOpacity: slider("Opacity (%)", "Social card", 100),
            shouldShowBondRewards: {
                name: "Rank 10 rewards",
                control: "boolean",
                table: { category: "Social card" },
            },

            personaLeft: slider("Left (%)", "Persona card", 100),
            personaTop: slider("Top (%)", "Persona card", 100),
            personaSize: slider("Size (px)", "Persona card", 400),
            personaOpacity: slider("Opacity (%)", "Persona card", 100),
        },
        ...defaultView({
            page: personaPage,
        }),
    });
</script>

{#snippet renderCards(args)}
    {const socialPlacement = $derived({
        left: args.socialLeft,
        top: args.socialTop,
        size: args.socialSize,
        opacity: args.socialOpacity,
    })}

    {const personaPlacement = $derived({
        left: args.personaLeft,
        top: args.personaTop,
        size: args.personaSize,
        opacity: args.personaOpacity,
    })}

    <readout>
        <placement>Social card: {formatPlacement(socialPlacement)}</placement>
        <placement>Persona card: {formatPlacement(personaPlacement)}</placement>
    </readout>

    <cards
        {@attach () => {
            page.data.game.settings.spoilers.shouldShowBondRewards =
                args.shouldShowBondRewards;
        }}
    >
        {#snippet socialCards()}
            <!-- A control change loads a new game; a card keeps its first. -->
            {#key args.shouldShowBondRewards}
                <social-bond-list>
                    <SocialBond
                        arcana={chariotWithItem}
                        rank={10}
                        rewardPersona={persona.jackOLantern}
                    />
                    <SocialBond
                        arcana={arcana.fool}
                        rank={2}
                        rewardPersona={persona.pixie}
                    />
                </social-bond-list>
            {/key}
        {/snippet}

        {#snippet personaCards()}
            <PersonaDetail persona={persona.jackOLantern} />
            <PersonaDetail persona={page.data.personas.get("Ara Mitama")} />
        {/snippet}

        {@render placed(socialPlacement, socialCards)}
        {@render placed(personaPlacement, personaCards)}
    </cards>
{/snippet}

{#snippet placed({ left, top, size, opacity }, cards)}
    <main
        style:--left="{left}%"
        style:--top="{top}%"
        style:--size="{size}px"
        style:--opacity="{opacity}%"
    >
        {@render cards()}
    </main>
{/snippet}

<Story name="Behind the cards' content" />

<style>
    readout {
        display: block;
        padding: 24px;
        user-select: all;
    }

    placement {
        display: block;
    }

    cards {
        display: flex;
        flex-direction: row;
        align-items: start;
        height: auto;
    }

    main {
        display: flex;
        flex: none;
        gap: 24px;
        width: auto;
        margin: 0;
    }

    main > :global(social-bond-list) {
        grid-template-columns: 200px 200px;
    }

    main > :global(persona) {
        display: block;
        width: 264px;
        padding-top: 0;
    }

    main > :global(persona > :not(identity)) {
        display: none;
    }

    main :global(:is(social-bond, identity)) {
        isolation: isolate;
        overflow: clip;
    }

    main :global(:is(social-bond, identity > header)::after) {
        content: var(--arcana-numeral) / "";
        position: absolute;
        top: var(--top);
        left: var(--left);
        z-index: -1;
        translate: -50% -50%;

        font: 700 var(--size) / 1 didot, "Bodoni 72", serif;
        color: var(--arcana-color);
        opacity: var(--opacity);
    }
</style>
