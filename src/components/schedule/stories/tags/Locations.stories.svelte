<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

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

    const createLine = (location) => ({ location, text });

    const createTaggedDay = (...locations) =>
        createDay(...locations.map(createLine));
</script>

<Story
    name="All"
    args={{ days: [createTaggedDay(...Object.values(LOCATION))] }}
/>
<Story name="Dorm" args={{ days: [createTaggedDay(LOCATION.dorm)] }} />
<Story name="School" args={{ days: [createTaggedDay(LOCATION.school)] }} />
<Story name="Tartarus" args={{ days: [createTaggedDay(LOCATION.tartarus)] }} />
