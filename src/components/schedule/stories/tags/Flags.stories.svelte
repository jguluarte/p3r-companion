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

    const createLine = (flag) => ({
        id: `4-21_${flag}`,
        flags: [flag],
        text: "An activity",
    });

    const createTaggedDay = (...flags) => createDay(...flags.map(createLine));
</script>

<Story name="All" args={{ days: [createTaggedDay(...Object.values(FLAG))] }} />
<Story name="Hangout" args={{ days: [createTaggedDay(FLAG.hangout)] }} />
<Story name="Optional" args={{ days: [createTaggedDay(FLAG.optional)] }} />
<Story name="Missable" args={{ days: [createTaggedDay(FLAG.missable)] }} />
<Story name="Money" args={{ days: [createTaggedDay(FLAG.money)] }} />
<Story name="Warning" args={{ days: [createTaggedDay(FLAG.warning)] }} />
<Story name="Deadline" args={{ days: [createTaggedDay(FLAG.deadline)] }} />
