<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";
    import * as fixture from "@js/persona/test/fixtures.js";

    import Header from "../Header.svelte";
    import SkillPage from "../../routes/skills/[name]/+page.svelte";

    const personas = [
        fixture.pixie,
        fixture.nekomata,
        fixture.omoikane,
        fixture.forneus,
        fixture.jackFrost,
    ];

    const game = new Game({ personas });

    const skillPage = { route: { id: "/skills/[name]" } };

    const { Story } = defineMeta({
        title: "Skill page",
        render: onItsPage,
        ...defaultView({
            sveltekit_experimental: { state: { page: skillPage } },
        }),
    });
</script>

{#snippet onItsPage(args)}
    {@const skill = page.data.skills.get(args.name)}

    <Header {game} showActiveSchedule={() => {}} />

    <main>
        <SkillPage data={{ skill, personas: fixture.personas, game }} />
    </main>
{/snippet}

<Story name="Learned by Personas" args={{ name: "Zio" }} />

<Story name="Learned by none" args={{ name: "Garu" }} />

<Story name="Some learners hidden" args={{ name: "Agi" }} />
