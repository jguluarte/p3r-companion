<script module>
    import { defineMeta } from "@storybook/sveltekit";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";

    import Month from "../schedule/Month.svelte";
    import Layout from "@routes/+layout.svelte";

    const lastNight = new Date(2026, 11, 22, 23, 40).toISOString();
    const thisMorning = new Date(2026, 11, 23, 10, 5).toISOString();

    const save = { player_level: 98, last_modified: lastNight };
    const conflictingSave = {
        player_level: 99,
        last_modified: thisMorning,
    };

    const schedulePage = { route: { id: "/" } };

    export { save, schedulePage, conflictingSave, renderSchedule };

    const { Story } = defineMeta({
        title: "schedule/saveConflict",
        render: renderSchedule,
        ...defaultView({ page: schedulePage, save, conflictingSave }),
    });

    const isInApril = ({ date }) => date.getMonth() === 3;

    const findAprilDays = ({ days }) => days.filter(isInApril);
</script>

{#snippet renderSchedule()}
    <Layout data={page.data}>
        <Month days={findAprilDays(page.data.timeline)} />
    </Layout>
{/snippet}

<Story name="saveFile.conflict;" />
