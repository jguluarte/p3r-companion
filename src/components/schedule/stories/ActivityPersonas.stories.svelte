<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { Timeline } from "@js/schedule/timeline.js";
    import { loadArcanaChartFromYAML } from "@js/fusion/fusion.svelte.js";
    import {
        scheduleEntries,
        findScheduleDay,
        findScheduleEntry,
        createScheduleDay,
    } from "@js/schedule/test/fixtures.js";

    import Month from "../Month.svelte";
    import { prepareGame } from "@components/stories/game.js";

    const { Story } = defineMeta({
        title: "schedule/activity/personas",
        ...defaultView(),
    });

    const hasPersonas = (rawActivity) => "personas" in rawActivity;
    const isCompendiumActivity = (rawActivity) =>
        hasPersonas(rawActivity) || "fusions" in rawActivity;

    const personas = findScheduleDay(hasPersonas);

    const { date } = findScheduleEntry(hasPersonas);
    const isOnThatNight = (entry) =>
        entry.date.getTime() === date.getTime() &&
        isCompendiumActivity(entry.rawActivity);

    const registering = createScheduleDay(
        ...scheduleEntries.filter(isOnThatNight),
    );

    const pixieRegistered = { persona: ["Pixie"] };
    const pixieShown = { ...pixieRegistered, show_completed: true };

    const createParameters = (save) => {
        const timeline = new Timeline([registering]);
        const page = { data: { timeline } };

        return { save, sveltekit_experimental: { state: { page } } };
    };

    const arcanaChart = await loadArcanaChartFromYAML();

    const loadGame = prepareGame({ arcanaChart });
</script>

<Story name="Default" asChild>
    <main>
        <Month days={[personas]} />
    </main>
</Story>

<Story
    name="Pixie registered, settings.shouldShowCompleted = true;"
    parameters={createParameters(pixieShown)}
    beforeEach={loadGame}
    asChild
>
    <main>
        <Month days={[registering]} />
    </main>
</Story>

<Story
    name="Pixie registered"
    parameters={createParameters(pixieRegistered)}
    beforeEach={loadGame}
    asChild
>
    <main>
        <Month days={[registering]} />
    </main>
</Story>
