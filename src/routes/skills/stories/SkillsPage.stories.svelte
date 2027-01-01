<script module>
    import jsyaml from "js-yaml";
    import { within, userEvent } from "storybook/test";
    import skillsYaml from "@data/skills.yaml?raw";
    import { defineMeta } from "@storybook/sveltekit";

    import { page } from "$app/state";

    import { RESOURCE, SKILL_TYPE } from "@constants";
    import { defaultView } from "@viewport";
    import { Skill } from "@js/skill/skill.js";
    import { earliestPersonas } from "@routes/personas/stories/PersonasPage.stories.svelte";

    import SkillsPage from "../+page.svelte";
    import Layout from "@routes/+layout.svelte";
    import { prepareGame } from "@components/stories/game.js";
    import {
        openFilters,
        closeFilters,
        searchByName,
    } from "@components/stories/filters.js";
    import { viewportFor } from "@components/stories/test-case.js";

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

    async function chooseType(filterList, type) {
        const types = filterList.getByRole("group", { name: "Type" });

        await userEvent.click(within(types).getByRole("button", { name: type }));
    }

    async function showFireSkills(context) {
        const filterList = await openFilters(context);

        await chooseType(filterList, SKILL_TYPE.fire);
        await closeFilters(filterList);
    }

    async function showFireOrIceSkills(context) {
        const filterList = await openFilters(context);

        await chooseType(filterList, SKILL_TYPE.fire);
        await chooseType(filterList, SKILL_TYPE.ice);
        await closeFilters(filterList);
    }

    async function showSkillsCostingHP(context) {
        const filterList = await openFilters(context);
        const cost = filterList.getByRole("group", { name: "Cost" });
        const hp = { name: RESOURCE.hp };

        await userEvent.click(within(cost).getByRole("button", hp));
        await closeFilters(filterList);
    }

    const searchForNothing = (context) => searchByName(context, "Fireball");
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

<Story
    name="iPad; panel open"
    globals={viewportFor("ipad11p")}
    play={openFilters}
/>

<Story
    name="iPhone; panel open"
    globals={viewportFor("iphone14pro")}
    play={openFilters}
/>

<Story name="Fire or ice skills" play={showFireOrIceSkills} />

<Story name="Skills that cost HP" play={showSkillsCostingHP} />
