<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { TIME_OF_DAY } from "@constants";
    import { Activity } from "@js/schedule/schedule.js";
    import { Timeline } from "@js/schedule/timeline.js";

    import Day from "../schedule/Day.svelte";

    const { Story } = defineMeta({ title: "Time of day" });

    const times = Object.values(TIME_OF_DAY);

    const date = new Date("2009-04-21");
    const text = "An activity";

    const activityAt = (time) => Activity.fromYAML({ date, time, text });
    const dayWith = (...schedules) => new Timeline(schedules).days[0];

    const day = dayWith(...times.map(activityAt));
</script>

<Story name="In a day" asChild>
    <main>
        <month>
            <Day {day} />
        </month>
    </main>
</Story>
