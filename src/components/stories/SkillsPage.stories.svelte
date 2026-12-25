<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { RESOURCE, SKILL_TYPE } from "@constants";
    import { defaultView } from "@viewport";

    import Header from "@components/Header.svelte";
    import SkillsPage from "../../routes/skills/+page.svelte";

    const onSkills = { state: { page: { route: { id: "/skills" } } } };

    const { Story } = defineMeta({
        title: "Skills page",
        render: onItsPage,
        ...defaultView({ sveltekit_experimental: onSkills }),
    });

    async function sortByCostDearestFirst({ canvas, userEvent }) {
        const cost = canvas.getByRole("button", { name: "Cost" });

        await userEvent.click(cost);
        await userEvent.click(cost);
    }

    async function showFireSkills({ canvas, userEvent }) {
        const type = canvas.getByRole("combobox", { name: "Filter by type" });

        await userEvent.selectOptions(type, SKILL_TYPE.fire);
    }

    async function showHPSkills({ canvas, userEvent }) {
        const cost = canvas.getByRole("combobox", { name: "Filter by cost" });

        await userEvent.selectOptions(cost, RESOURCE.hp);
    }

    async function showAlmightySPSkills({ canvas, userEvent }) {
        const type = canvas.getByRole("combobox", { name: "Filter by type" });
        const cost = canvas.getByRole("combobox", { name: "Filter by cost" });

        await userEvent.selectOptions(type, SKILL_TYPE.almighty);
        await userEvent.selectOptions(cost, RESOURCE.sp);
    }

    async function searchForNothing({ canvas, userEvent }) {
        await userEvent.type(canvas.getByRole("searchbox"), "Fireball");
    }
</script>

{#snippet onItsPage()}
    <Header game={page.data.game} showActiveSchedule={() => {}} />

    <main>
        <SkillsPage data={page.data} />
    </main>
{/snippet}

<Story name="Every skill" />

<Story name="Sorted by cost, dearest first" play={sortByCostDearestFirst} />

<Story name="Fire skills" play={showFireSkills} />

<Story name="Skills that cost HP" play={showHPSkills} />

<Story name="Almighty skills that cost SP" play={showAlmightySPSkills} />

<Story name="No skill found" play={searchForNothing} />
