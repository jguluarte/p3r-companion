<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { ACTIVITY_TYPES } from "@constants";
    import { dayOfFirst } from "@js/schedule/test/fixtures.js";

    import { onTheirDays } from "../Activity.stories.svelte";

    const { Story } = defineMeta({
        title: "schedule/tags",
        render: onTheirDays,
        ...defaultView(),
    });

    const isStatInAShop = (line) =>
        line.type === ACTIVITY_TYPES.STAT && line.sub_location;

    const day = dayOfFirst(isStatInAShop);
    const storyDay = dayOfFirst((line) => line.story);
</script>

<Story name="Default" args={{ days: [day] }} />
<Story name="Story" args={{ days: [storyDay] }} />
