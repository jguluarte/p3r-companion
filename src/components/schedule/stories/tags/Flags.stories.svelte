<script module>
    import { defineMeta } from "@storybook/sveltekit";

    import { FLAG } from "@constants";
    import { defaultView } from "@viewport";
    import { createDay } from "@js/schedule/test/fixtures.js";

    import { renderDays } from "../Activity.stories.svelte";

    const { Story } = defineMeta({
        title: "schedule/tags/flags",
        render: renderDays,
        ...defaultView(),
    });

    const createRawActivity = (flag) => ({
        id: `4-21_${flag}`,
        flags: [flag],
        text: "An activity",
    });

    const createFlagDay = (...flags) =>
        createDay(...flags.map(createRawActivity));
</script>

<Story name="All" args={{ days: [createFlagDay(...Object.values(FLAG))] }} />
