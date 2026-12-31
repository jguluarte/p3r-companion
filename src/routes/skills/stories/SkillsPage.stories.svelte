<script module>
    import jsyaml from "js-yaml";
    import { userEvent } from "storybook/test";
    import skillsYaml from "@data/skills.yaml?raw";
    import { defineMeta } from "@storybook/sveltekit";

    import { page } from "$app/state";

    import { SKILL_TYPE } from "@constants";
    import { defaultView } from "@viewport";
    import { Skill } from "@js/skill/skill.js";
    import { earliestPersonas } from "@routes/personas/stories/PersonasPage.stories.svelte";

    import SkillsPage from "../+page.svelte";
    import Layout from "@routes/+layout.svelte";
    import { prepareGame } from "@components/stories/game.js";
    import { addFilter } from "@components/stories/search-box.js";

    const skills = Object.entries(jsyaml.load(skillsYaml)).map(
        ([name, yaml]) => Skill.fromYAML(name, yaml),
    );

    const isLearnedEarly = ({ name }) =>
        earliestPersonas.some((persona) => persona.levelFor(name));

    const earliestSkills = new Map(
        skills.filter(isLearnedEarly).map((skill) => [skill.name, skill]),
    );

    const loadGame = prepareGame();
    const skillsPage = {
        route: { id: "/skills" },
        data: { skills: earliestSkills },
    };

    export { skills, loadGame, renderPage, skillsPage };

    const { Story } = defineMeta({
        title: "skills",
        render: renderPage,
        beforeEach: loadGame,
        ...defaultView({
            page: skillsPage,
        }),
    });

    async function sortByCostDearestFirst({ canvas }) {
        const cost = canvas.getByRole("button", { name: "Cost" });

        await userEvent.click(cost);
        await userEvent.click(cost);
    }

    async function showFireSkills({ canvas }) {
        await addFilter(canvas, "fire", SKILL_TYPE.fire);
    }

    async function showFireAndIceSkills(story) {
        await showFireSkills(story);
        await addFilter(story.canvas, "ice", SKILL_TYPE.ice);
    }

    async function showSkillsCostingHP({ canvas }) {
        await addFilter(canvas, "hp", "Costs HP");
    }

    async function searchForNothing({ canvas }) {
        await userEvent.type(canvas.getByRole("searchbox"), "Fireball");
    }
</script>

{#snippet renderPage()}
    <Layout data={page.data}>
        <SkillsPage data={page.data} />
    </Layout>
{/snippet}

<Story name="Default" />

<Story name="Sorted by cost, dearest first" play={sortByCostDearestFirst} />

<Story name="Fire skills" play={showFireSkills} />

<Story name="No skill found" play={searchForNothing} />

<Story name="Fire or ice skills" play={showFireAndIceSkills} />

<Story name="Skills that cost HP" play={showSkillsCostingHP} />
