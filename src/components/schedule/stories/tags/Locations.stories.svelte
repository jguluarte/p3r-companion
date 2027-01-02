<script module>
    import { defineMeta } from "@storybook/sveltekit";

    import { LOCATION } from "@constants";
    import { defaultView } from "@viewport";
    import { createDay } from "@js/schedule/test/fixtures.js";

    import { renderDays } from "../Activity.stories.svelte";

    const { Story } = defineMeta({
        title: "schedule/tags/locations",
        render: renderDays,
        ...defaultView(),
    });

    const text = "An activity";

    const createRawActivity = (location) => ({ location, text });

    const createLocationDay = (...locations) =>
        createDay(...locations.map(createRawActivity));
</script>

<Story
    name="All"
    args={{ days: [createLocationDay(...Object.values(LOCATION))] }}
/>
