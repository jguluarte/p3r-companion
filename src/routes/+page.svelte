<script>
    import jsyaml from "js-yaml";
    import scheduleYaml from "@data/schedule.yaml?raw";

    import { Timeline } from "@js/schedule/timeline.js";

    import Month from "@components/schedule/Month.svelte";
    import PageTitle from "@components/PageTitle.svelte";

    let { data } = $props();

    const game = $derived(data.game);
    const yaml = jsyaml.load(scheduleYaml);

    const timeline = $derived(
        Timeline.fromYAML(yaml, game)
    );
</script>

<PageTitle name="Schedule" />

{#each timeline.months as month}
    <Month {month} />
{/each}
