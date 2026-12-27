<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { SKILL_TYPE } from "@constants";
    import { defaultView } from "@viewport";
    import { Skill } from "@js/skill/skill.js";
    import { Game } from "@js/core/game.svelte.js";
    import * as fixture from "@js/persona/test/fixtures.js";
    import { april21 } from "@js/schedule/test/fixtures.js";

    import Header from "../Header.svelte";
    import SkillPage from "../../routes/skills/[name]/+page.svelte";

    const personas = [
        fixture.pixie,
        fixture.nekomata,
        fixture.omoikane,
        fixture.forneus,
        fixture.jackFrost,
    ];

    const game = new Game({ personas, schedule: april21.activities });

    const header = $state({ height: 0 });

    const partyMemberSkill = Skill.fromYAML("Practice Swing", {
        type: SKILL_TYPE.almighty,
        cost: "Theurgy gauge",
    });

    const skillPage = { route: { id: "/skills/[name]" } };

    const { Story } = defineMeta({
        title: "Skill page",
        render: onItsPage,
        ...defaultView({
            sveltekit_experimental: { state: { page: skillPage } },
        }),
    });

    async function showHidden({ canvas, userEvent }) {
        const name = "1 learner hidden.";

        await userEvent.click(canvas.getByRole("button", { name }));
    }
</script>

{#snippet onItsPage(args)}
    {@render onPage(page.data.skills.get(args.name))}
{/snippet}

{#snippet onPage(skill)}
    <Header
        {game}
        showActiveSchedule={() => {}}
        bind:height={header.height}
    />

    <main style:--header-height="{header.height}px">
        <SkillPage data={{ skill, personas: fixture.personas, game }} />
    </main>
{/snippet}

<Story name="Learned by Personas" args={{ name: "Zio" }} />

<Story name="Some learners hidden" args={{ name: "Agi" }} />

<Story name="Hidden learners shown" args={{ name: "Agi" }} play={showHidden} />

<Story name="Used by a party member" asChild>
    {@render onPage(partyMemberSkill)}
</Story>
