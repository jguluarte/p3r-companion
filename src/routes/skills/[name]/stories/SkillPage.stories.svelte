<script module>
    import { userEvent } from "storybook/test";
    import { defineMeta } from "@storybook/sveltekit";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";
    import * as fixture from "@js/persona/test/fixtures.js";
    import { april21 } from "@js/schedule/test/fixtures.js";
    import { loadSkillsFromYAML } from "@js/skill/skill.svelte.js";

    import SkillPage from "../+page.svelte";
    import Layout from "@routes/+layout.svelte";
    import { prepareGame } from "@components/stories/game.js";

    const skills = await loadSkillsFromYAML();

    const personas = [
        fixture.pixie,
        fixture.nekomata,
        fixture.omoikane,
        fixture.forneus,
        fixture.jackFrost,
    ];

    const skillPage = { route: { id: "/skills/[name]" } };
    const loadGame = prepareGame({ personas, schedule: april21.activities });

    export { loadGame, skillPage, detailPage, renderPage };

    const { Story } = defineMeta({
        title: "skills/detail",
        render: renderPage,
        beforeEach: loadGame,
        ...defaultView({
            page: skillPage,
        }),
    });

    async function showHidden({ canvas }) {
        const name = "1 learner hidden.";

        await userEvent.click(canvas.getByRole("button", { name }));
    }
</script>

{#snippet renderPage(args)}
    {@render detailPage(skills.fromSlug(args.name))}
{/snippet}

{#snippet detailPage(skill, personas = fixture.personas)}
    <Layout data={page.data}>
        <SkillPage data={{ skill, personas, game: page.data.game }} />
    </Layout>
{/snippet}

<Story name="No learner hidden" args={{ name: "Zio" }} />

<Story name="Some learners hidden" args={{ name: "Agi" }} />

<Story name="Hidden learners shown" args={{ name: "Agi" }} play={showHidden} />

<Story name="Unlocked by two Personas" asChild>
    {@render detailPage(skills.get("Cadenza"), page.data.personas)}
</Story>
