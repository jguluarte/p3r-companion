<script module>
    import jsyaml from "js-yaml";
    import { expect, userEvent } from "storybook/test";
    import skillsYaml from "@data/skills.yaml?raw";
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { SKILL_TYPE } from "@constants";
    import { defaultView } from "@viewport";
    import { Skill } from "@js/skill/skill.js";
    import { earliestPersonas } from "@routes/personas/stories/PersonasPage.stories.svelte";

    import SkillsPage from "../+page.svelte";
    import Layout from "@routes/+layout.svelte";
    import { prepareGame } from "@components/stories/game.js";
    import { listOnThisScreen } from "@components/skills/stories/skill-list.js";
    import {
        nameLength,
        wordLength,
        findLongest,
    } from "@components/stories/longest-text.js";

    const skills = Object.entries(jsyaml.load(skillsYaml)).map(
        ([name, yaml]) => Skill.fromYAML(name, yaml),
    );

    const isLearnedEarly = ({ name }) =>
        earliestPersonas.some((persona) => persona.levelFor(name));

    const mapByName = (skills) =>
        new Map(skills.map((skill) => [skill.name, skill]));

    const earliestSkills = mapByName(skills.filter(isLearnedEarly));

    const typeLength = ({ type }) => type.length;
    const costLength = ({ cost }) => cost?.text.length ?? 0;
    const descriptionLength = ({ description = "" }) => description.length;

    const longestSkills = mapByName([
        findLongest(skills, { by: nameLength }),
        findLongest(skills, { by: wordLength }),
        findLongest(skills, { by: typeLength }),
        findLongest(skills, { by: costLength }),
        findLongest(skills, { by: descriptionLength }),
    ]);

    const skillsPage = {
        route: { id: "/skills" },
        data: { skills: earliestSkills },
    };

    const { Story } = defineMeta({
        title: "skills",
        render: renderPage,
        beforeEach: prepareGame(),
        ...defaultView({
            sveltekit_experimental: { state: { page: skillsPage } },
        }),
    });

    const longestTexts = {
        save: { show_all_personas: true },
        sveltekit_experimental: {
            state: { page: { data: { skills: longestSkills } } },
        },
    };

    async function listPassesItsLayoutChecks({ canvasElement }) {
        await document.fonts.ready;

        const { skills } = page.data;
        const list = listOnThisScreen(canvasElement, skills);

        await expect(list.entries).toHaveLength(skills.size);
        await expect(list.failures).toEqual([]);
    }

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

<Story
    name="Default"
    tags={["testedOnExtraScreens"]}
    play={listPassesItsLayoutChecks}
/>

<Story
    name="The longest name, type, cost and description"
    tags={["!dev", "testedOnExtraScreens"]}
    parameters={longestTexts}
    play={listPassesItsLayoutChecks}
/>

<Story name="Sorted by cost, dearest first" play={sortByCostDearestFirst} />

<Story name="Fire skills" play={showFireSkills} />

<Story name="No skill found" play={searchForNothing} />
