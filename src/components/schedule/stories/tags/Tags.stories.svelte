<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { ACTIVITY_TYPES } from "@constants";
    import { findScheduleDay } from "@js/schedule/test/fixtures.js";

    import { renderDays } from "../Activity.stories.svelte";

    const { Story } = defineMeta({
        title: "schedule/tags",
        render: renderDays,
        ...defaultView(),
    });

    const isStatInAShop = (line) =>
        line.type === ACTIVITY_TYPES.STAT && line.sub_location;

    const day = findScheduleDay(isStatInAShop);
    const storyDay = findScheduleDay((line) => line.story);
</script>

<Story name="Default" args={{ days: [day] }} />
<Story name="Story" args={{ days: [storyDay] }} />
