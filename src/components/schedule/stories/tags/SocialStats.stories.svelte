<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { ACTIVITY_TYPES, SOCIAL_STAT } from "@constants";
    import { dayWith } from "@js/schedule/test/fixtures.js";

    import { onTheirDays } from "../Activity.stories.svelte";

    const { Story } = defineMeta({
        title: "schedule/tags/socialStats",
        render: onTheirDays,
        ...defaultView(),
    });

    const text = "An activity";

    const entryRaising = (stat) => ({ type: ACTIVITY_TYPES.STAT, stat, text });

    const days = (...stats) => ({
        days: [dayWith(...stats.map(entryRaising))],
    });
</script>

<Story name="All" args={days(...Object.values(SOCIAL_STAT))} />
<Story name="Charm" args={days(SOCIAL_STAT.charm)} />
<Story name="Courage" args={days(SOCIAL_STAT.courage)} />
<Story name="Academics" args={days(SOCIAL_STAT.academics)} />
