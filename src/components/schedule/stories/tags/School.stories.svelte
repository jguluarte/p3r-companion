<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { raw, createDay } from "@js/schedule/test/fixtures.js";

    import { renderDays } from "../Activity.stories.svelte";

    const { Story } = defineMeta({
        title: "schedule/tags/locations",
        render: renderDays,
        ...defaultView(),
    });

    const day = createDay(
        raw.stayAwake,
        raw.studyTogether,
        raw.buyTakoyaki,
        raw.storyBattle,
    );
</script>

<Story
    name="School beside the other locations and Academics"
    args={{ days: [day] }}
/>
