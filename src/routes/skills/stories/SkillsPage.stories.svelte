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

    const skills = Object.entries(jsyaml.load(skillsYaml)).map(
        ([name, yaml]) => Skill.fromYAML(name, yaml),
    );

    const isLearnedEarly = ({ name }) =>
        earliestPersonas.some((persona) => persona.levelFor(name));

    const earliestSkills = new Map(
        skills.filter(isLearnedEarly).map((skill) => [skill.name, skill]),
    );

    const skillsPage = {
        route: { id: "/skills" },
        data: { skills: earliestSkills },
    };

    export { skills, renderPage, skillsPage };

    const { Story } = defineMeta({
        title: "skills",
        render: renderPage,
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
        const type = canvas.getByRole("combobox", { name: "Type" });

        await userEvent.selectOptions(type, SKILL_TYPE.fire);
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

<Story name="Sorted by name" />

<Story name="Sorted by cost, dearest first" play={sortByCostDearestFirst} />

<Story name="Fire skills" play={showFireSkills} />

<Story name="No skill found" play={searchForNothing} />
