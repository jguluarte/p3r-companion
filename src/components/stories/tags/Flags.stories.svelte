<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { FLAG } from "@constants";
    import { screens } from "@screens";
    import { Timeline } from "@js/schedule/timeline.js";
    import { raw } from "@js/schedule/test/fixtures.js";

    import Day from "../../schedule/Day.svelte";

    const { Story } = defineMeta({
        title: "Tags/Flags",
        parameters: { viewport: { options: screens } },
    });

    const date = new Date("2009-04-21");

    const entryFlagged = (flag) => ({
        id: `4-21_${flag}`,
        flags: [flag],
        text: "An activity",
    });

    const evening = [
        raw.studyTogether, raw.watchMovie, raw.returnNotebook,
        ...[FLAG.money, FLAG.warning, FLAG.deadline].map(entryFlagged),
    ];

    const dayOf = (yaml) => Timeline.fromYAML([yaml]).days[0];

    const day = dayOf({ date, evening });
</script>

<Story name="Flags" asChild>
    <main>
        <month>
            <Day {day} />
        </month>
    </main>
</Story>
