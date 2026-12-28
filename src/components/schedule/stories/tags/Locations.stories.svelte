<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { LOCATION } from "@constants";
    import { defaultView } from "@viewport";
    import { dayWith } from "@js/schedule/test/fixtures.js";

    import { onTheirDays } from "../Activity.stories.svelte";

    const { Story } = defineMeta({
        title: "schedule/tags/locations",
        render: onTheirDays,
        ...defaultView(),
    });

    const text = "An activity";

    const entryAt = (location) => ({ location, text });

    const days = (...locations) => ({
        days: [dayWith(...locations.map(entryAt))],
    });
</script>

<Story name="All" args={days(...Object.values(LOCATION))} />
<Story name="Dorm" args={days(LOCATION.dorm)} />
<Story name="School" args={days(LOCATION.school)} />
<Story name="Tartarus" args={days(LOCATION.tartarus)} />
