<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { ACTIVITY_TYPES, SOCIAL_STAT } from "@constants";
    import { findScheduleDay } from "@js/schedule/test/fixtures.js";

    import { renderDays } from "./Activity.stories.svelte";

    const { Story } = defineMeta({
        title: "schedule/activity/stat",
        render: renderDays,
        ...defaultView(),
    });

    const raises = (stat) => (rawActivity) =>
        rawActivity.type === ACTIVITY_TYPES.STAT && rawActivity.stat === stat;

    const findStatDays = (isWanted) =>
        Object.values(SOCIAL_STAT).map((stat) =>
            findScheduleDay(
                (rawActivity) =>
                    raises(stat)(rawActivity) && isWanted(rawActivity),
            ),
        );

    const defaultDays = findStatDays(
        (rawActivity) => !rawActivity.rank && !rawActivity.answers,
    );
    const rankUp = findStatDays((rawActivity) => rawActivity.rank);
</script>

<Story name="Default" args={{ days: defaultDays }} />
<Story name="Rank up" args={{ days: rankUp }} />
