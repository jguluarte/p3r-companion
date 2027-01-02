<script module>
    import { defineMeta } from "@storybook/sveltekit";

    import { LOCATION } from "@constants";
    import { defaultView } from "@viewport";
    import { raw, createDay } from "@js/schedule/test/fixtures.js";

    import { renderDays } from "../Activity.stories.svelte";

    const { Story } = defineMeta({
        title: "schedule/tags/locations",
        render: renderDays,
        ...defaultView(),
    });

    const text = "An activity";

    const createRawActivity = (location) => ({ location, text });

    const day = createDay(...Object.values(LOCATION).map(createRawActivity));

    const schoolDay = createDay(
        raw.stayAwake,
        raw.studyTogether,
        raw.buyTakoyaki,
        raw.storyBattle,
    );
</script>

<Story name="All" args={{ days: [day] }} />

<Story
    name="School beside the other locations and Academics"
    args={{ days: [schoolDay] }}
/>
