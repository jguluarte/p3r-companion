<script>
    import jsyaml from "js-yaml";
    import scheduleYaml from "@data/schedule.yaml?raw";

    import { Timeline } from "@js/schedule/timeline.js";

    import Month from "@components/schedule/Month.svelte";
    import PageTitle from "@components/PageTitle.svelte";

    const timeline = Timeline.fromYAML(jsyaml.load(scheduleYaml));


    const months = Map.groupBy(
        timeline.days,
        ({ date }) => `${date.getYear()}-${date.getMonth()}`
    ).values();

</script>

<PageTitle name="Schedule" />

{#each months as days}
    <Month {days} />
{/each}
