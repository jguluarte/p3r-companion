<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { FLAG } from "@constants";
    import { defaultView } from "@viewport";
    import { createDay } from "@js/schedule/test/fixtures.js";

    import { renderDays } from "../Activity.stories.svelte";

    const { Story } = defineMeta({
        title: "schedule/tags/flags",
        render: renderDays,
        ...defaultView(),
    });

    const createRawActivity = (flag) => ({
        id: `4-21_${flag}`,
        flags: [flag],
        text: "An activity",
    });

    const createFlagDay = (...flags) =>
        createDay(...flags.map(createRawActivity));
</script>

<Story name="All" args={{ days: [createFlagDay(...Object.values(FLAG))] }} />
<Story name="Hangout" args={{ days: [createFlagDay(FLAG.hangout)] }} />
<Story name="Optional" args={{ days: [createFlagDay(FLAG.optional)] }} />
<Story name="Missable" args={{ days: [createFlagDay(FLAG.missable)] }} />
<Story name="Money" args={{ days: [createFlagDay(FLAG.money)] }} />
<Story name="Warning" args={{ days: [createFlagDay(FLAG.warning)] }} />
<Story name="Deadline" args={{ days: [createFlagDay(FLAG.deadline)] }} />
