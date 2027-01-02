<script module>
    import { defineMeta } from "@storybook/sveltekit";

    import { defaultView } from "@viewport";
    import { ACTIVITY_TYPES } from "@constants";
    import { findScheduleDay } from "@js/schedule/test/fixtures.js";

    import { renderDays } from "../Activity.stories.svelte";

    const { Story } = defineMeta({
        title: "schedule/tags",
        render: renderDays,
        ...defaultView(),
    });

    const isStatWithSubLocation = ({ type, sub_location }) =>
        type === ACTIVITY_TYPES.STAT && sub_location;

    const day = findScheduleDay(isStatWithSubLocation);
    const storyDay = findScheduleDay(({ story }) => story);
</script>

<Story name="Social stat, location and sub-location" args={{ days: [day] }} />
<Story name="Story" args={{ days: [storyDay] }} />
