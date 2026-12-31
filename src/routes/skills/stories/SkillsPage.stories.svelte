<script module>
    import jsyaml from "js-yaml";
    import { userEvent } from "storybook/test";
    import skillsYaml from "@data/skills.yaml?raw";
    import { defineMeta } from "@storybook/sveltekit";

    import { page } from "$app/state";

    import { SORT, RESOURCE, SKILL_TYPE } from "@constants";
    import { defaultView } from "@viewport";
    import { Skill } from "@js/skill/skill.js";
    import { earliestPersonas } from "@routes/personas/stories/PersonasPage.stories.svelte";

    import SkillsPage from "../+page.svelte";
    import Layout from "@routes/+layout.svelte";
    import { prepareGame } from "@components/stories/game.js";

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

    async function closeFilter({ canvasElement }, head) {
        await userEvent.click(head);
        await userEvent.click(canvasElement);
    }

    async function sortByCostDearestFirst(story) {
        const { canvas } = story;
        const cost = canvas.getByRole("button", { name: "Cost" });
        const name = SORT.descending;

        await userEvent.click(cost);
        await userEvent.click(canvas.getByRole("button", { name }));
        await closeFilter(story, cost);
    }

    async function chooseValues(story, title, ...values) {
        const { canvas } = story;
        const head = canvas.getByRole("button", { name: title });
        await userEvent.click(head);

        for (const name of values) {
            await userEvent.click(canvas.getByRole("checkbox", { name }));
        }

        await closeFilter(story, head);
    }

    const showFireSkills = (story) =>
        chooseValues(story, "Type", SKILL_TYPE.fire);
    const showFireAndIceSkills = (story) =>
        chooseValues(story, "Type", SKILL_TYPE.fire, SKILL_TYPE.ice);
    const showSkillsThatCostHP = (story) =>
        chooseValues(story, "Cost", RESOURCE.hp);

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

<Story name="Fire and ice skills" play={showFireAndIceSkills} />

<Story name="Skills that cost HP" play={showSkillsThatCostHP} />
