<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { SKILL_TYPE } from "@constants";
    import { defaultView } from "@viewport";

    import Layout from "../../routes/+layout.svelte";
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
        const type = canvas.getByRole("combobox", { name: "Type" });

        await userEvent.selectOptions(type, SKILL_TYPE.fire);
    }

    async function searchForNothing({ canvas, userEvent }) {
        await userEvent.type(canvas.getByRole("searchbox"), "Fireball");
    }
</script>

{#snippet onItsPage()}
    <Layout data={page.data}>
        <SkillsPage data={page.data} />
    </Layout>
{/snippet}

<Story name="Every skill" />

<Story name="Sorted by cost, dearest first" play={sortByCostDearestFirst} />

<Story name="Fire skills" play={showFireSkills} />

<Story name="No skill found" play={searchForNothing} />
