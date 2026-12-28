<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { raw, dayWith } from "@js/schedule/test/fixtures.js";

    import { onTheirDays } from "../Activity.stories.svelte";

    const { Story } = defineMeta({
        title: "schedule/tags/locations",
        render: onTheirDays,
        ...defaultView(),
    });

    const day = dayWith(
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
