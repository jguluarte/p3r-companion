<script module>
    import { userEvent } from "storybook/test";
    import { defineMeta } from "@storybook/sveltekit";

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
    import { domSearch } from "@components/stories/test-case.js";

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

        return { save, page };
    };

    const arcanaChart = await loadArcanaChartFromYAML();

    const loadGame = prepareGame({ arcanaChart });

    const showAcquired = async ({ canvasElement }) => {
        await userEvent.click(domSearch(canvasElement, "activity button"));
    };

    export { createParameters, loadGame, registering };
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

<Story
    name="Pixie registered, showing completed on its activity"
    parameters={createParameters(pixieRegistered)}
    beforeEach={loadGame}
    play={showAcquired}
    asChild
>
    <main>
        <Month days={[registering]} />
    </main>
</Story>
