<script module>
    import jsyaml from "js-yaml";
    import scheduleYaml from "@data/schedule.yaml?raw";
    import { defineMeta } from "@storybook/sveltekit";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";
    import { Timeline } from "@js/schedule/timeline.js";

    import Month from "../schedule/Month.svelte";
    import Layout from "@routes/+layout.svelte";

    const lastNight = new Date(2026, 11, 22, 23, 40).toISOString();
    const thisMorning = new Date(2026, 11, 23, 8, 5).toISOString();

    const save = { last_modified: lastNight };
    const conflictingSave = { last_modified: thisMorning };

    const timeline = Timeline.fromYAML(jsyaml.load(scheduleYaml));

    const schedulePage = { route: { id: "/" } };

    const { Story } = defineMeta({
        title: "schedule/saveConflict",
        render: renderSchedule,
        ...defaultView({ page: schedulePage, save, conflictingSave }),
    });

    const april = timeline.days.filter(({ date }) => date.getMonth() === 3);
</script>

{#snippet renderSchedule()}
    <Layout data={page.data}>
        <Month days={april} />
    </Layout>
{/snippet}

<Story name="Default" />
