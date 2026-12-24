<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { SCHEDULE_TYPE } from "@constants";
    import { Timeline } from "@js/schedule/timeline.js";

    import Day from "../../schedule/Day.svelte";

    const { Story } = defineMeta({ title: "Tags/Types" });

    const date = new Date("2009-04-21");
    const evening = [{ type: SCHEDULE_TYPE.money, text: "An activity" }];

    const dayOf = (yaml) => Timeline.fromYAML([yaml]).days[0];

    const day = dayOf({ date, evening });
</script>

<Story name="Money" asChild>
    <main>
        <month>
            <Day {day} />
        </month>
    </main>
</Story>
