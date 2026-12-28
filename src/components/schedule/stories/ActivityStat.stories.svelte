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

    const raises = (stat) => (line) =>
        line.type === ACTIVITY_TYPES.STAT && line.stat === stat;

    const firstOfEach = (isWanted) => ({
        days: Object.values(SOCIAL_STAT).map((stat) =>
            findScheduleDay((line) => raises(stat)(line) && isWanted(line)),
        ),
    });

    const plain = firstOfEach((line) => !line.rank && !line.answers);
    const rankUp = firstOfEach((line) => line.rank);
</script>

<Story name="Default" args={plain} />
<Story name="Rank up" args={rankUp} />
