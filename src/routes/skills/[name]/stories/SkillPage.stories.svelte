<script module>
    import { userEvent } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { SKILL_TYPE } from "@constants";
    import { defaultView } from "@viewport";
    import { Skill } from "@js/skill/skill.js";
    import { Game } from "@js/core/game.svelte.js";
    import * as fixture from "@js/persona/test/fixtures.js";
    import { april21 } from "@js/schedule/test/fixtures.js";

    import SkillPage from "../+page.svelte";
    import Layout from "@routes/+layout.svelte";

    const personas = [
        fixture.pixie,
        fixture.nekomata,
        fixture.omoikane,
        fixture.forneus,
        fixture.jackFrost,
    ];

    function loadGame({ parameters }) {
        const { data } = parameters.sveltekit_experimental.state.page;

        data.game = new Game({ personas, schedule: april21.activities });
    }

    const partyMemberSkill = Skill.fromYAML("Practice Swing", {
        type: SKILL_TYPE.almighty,
        cost: "Theurgy gauge",
    });

    const skillPage = { route: { id: "/skills/[name]" } };

    const { Story } = defineMeta({
        title: "skills/detail",
        render: onItsPage,
        beforeEach: loadGame,
        ...defaultView({
            sveltekit_experimental: { state: { page: skillPage } },
        }),
    });

    async function showHidden({ canvas }) {
        const name = "1 learner hidden.";

        await userEvent.click(canvas.getByRole("button", { name }));
    }
</script>

{#snippet onItsPage(args)}
    {@render onPage(page.data.skills.get(args.name))}
{/snippet}

{#snippet onPage(skill)}
    <Layout data={page.data}>
        <SkillPage
            data={{ skill, personas: fixture.personas, game: page.data.game }}
        />
    </Layout>
{/snippet}

<Story name="Default" args={{ name: "Zio" }} />

<Story name="Some learners hidden" args={{ name: "Agi" }} />

<Story name="Hidden learners shown" args={{ name: "Agi" }} play={showHidden} />

<Story name="Used by a party member" asChild>
    {@render onPage(partyMemberSkill)}
</Story>
