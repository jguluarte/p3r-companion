<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { createDay } from "@js/schedule/test/fixtures.js";
    import { ACTIVITY_TYPES, SOCIAL_STAT } from "@constants";

    import { renderDays } from "../Activity.stories.svelte";

    const { Story } = defineMeta({
        title: "schedule/tags/socialStats",
        render: renderDays,
        ...defaultView(),
    });

    const text = "An activity";

    const createRawActivity = (stat) => ({
        type: ACTIVITY_TYPES.STAT,
        stat,
        text,
    });

    const createStatDay = (...stats) =>
        createDay(...stats.map(createRawActivity));
</script>

<Story
    name="All"
    args={{ days: [createStatDay(...Object.values(SOCIAL_STAT))] }}
/>
<Story name="Charm" args={{ days: [createStatDay(SOCIAL_STAT.charm)] }} />
<Story name="Courage" args={{ days: [createStatDay(SOCIAL_STAT.courage)] }} />
<Story
    name="Academics"
    args={{ days: [createStatDay(SOCIAL_STAT.academics)] }}
/>
