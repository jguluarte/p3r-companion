<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { ACTIVITY_TYPES } from "@constants";
    import { dayOfFirst } from "@js/schedule/test/fixtures.js";

    import Day from "@components/schedule/Day.svelte";

    const { Story } = defineMeta({
        title: "schedule/tags",
        ...defaultView(),
    });

    const isStatInAShop = (line) =>
        line.type === ACTIVITY_TYPES.STAT && line.sub_location;

    const day = dayOfFirst(isStatInAShop);
    const storyDay = dayOfFirst((line) => line.story);
</script>

<Story name="Default" asChild>
    <main>
        <month>
            <Day {day} />
        </month>
    </main>
</Story>

<Story name="Story" asChild>
    <main>
        <month>
            <Day day={storyDay} />
        </month>
    </main>
</Story>
