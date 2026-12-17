<script>
    import jsyaml from "js-yaml";
    import scheduleYaml from "@data/schedule.yaml?raw";

    import { Timeline } from "@js/schedule/timeline.js";

    import Day from "@components/schedule/Day.svelte";
    import PageTitle from "@components/PageTitle.svelte";

    const timeline = Timeline.fromYAML(jsyaml.load(scheduleYaml));

    const monthAndYear = { month: "long", year: "numeric" };
    const monthOf = (day) => day.date.toLocaleDateString("en-US", monthAndYear);

    const months = Map.groupBy(timeline.days, monthOf);
</script>

<PageTitle name="Schedule" />

{#each months as [month, days]}
    <section>
        <h2>{month}</h2>

        {#each days as day}
            <Day {day} />
        {/each}
    </section>
{/each}
