<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";

    import Header from "@components/Header.svelte";
    import SkillsPage from "../../routes/skills/+page.svelte";

    const onSkills = { state: { page: { route: { id: "/skills" } } } };

    const { Story } = defineMeta({
        title: "Skills page",
        render: onItsPage,
        ...defaultView({ sveltekit_experimental: onSkills }),
    });

    // prettier-ignore
    const oneOfEachType = new Set([
        "Agi", "Dia", "Zio", "Bufu", "Garu", "Eiha", "Kouha", "Pulinpa",
        "Tarukaja", "Ice Boost", "Life Drain", "Power Slash", "Sonic Punch",
        "Single Shot",
    ]);

    const withOneOfEachType = ({ skills }) => {
        const entries = [...skills].filter(([name]) => oneOfEachType.has(name));

        return { skills: new Map(entries) };
    };

    async function searchForNothing({ canvas, userEvent }) {
        await userEvent.type(canvas.getByRole("searchbox"), "Fireball");
    }
</script>

{#snippet onItsPage()}
    <Header game={page.data.game} showActiveSchedule={() => {}} />

    <main>
        <SkillsPage data={withOneOfEachType(page.data)} />
    </main>
{/snippet}

<Story name="One skill of each type" />

<Story name="No skill found" play={searchForNothing} />
