<script module>
    import { userEvent } from "storybook/test";
    import { defineMeta } from "@storybook/sveltekit";

    import { defaultView } from "@viewport";
    import { Timeline } from "@js/schedule/timeline.js";
    import { findScheduleDay } from "@js/schedule/test/fixtures.js";

    import Month from "../Month.svelte";
    import { prepareGame } from "@components/stories/game.js";
    import { domSearch } from "@components/stories/test-case.js";

    const { Story } = defineMeta({
        title: "schedule/activity/personas",
        excludeStories: [
            "createParameters",
            "loadGame",
            "personasDay",
            "pixieRegistered",
        ],
        ...defaultView(),
    });

    const hasPersonas = (rawActivity) => "personas" in rawActivity;

    const personasDay = findScheduleDay(hasPersonas);

    const pixieRegistered = { persona: ["Pixie"] };
    const pixieShown = { ...pixieRegistered, show_completed: true };
    const atLevel7 = { player_level: 7 };

    const createParameters = (save) => {
        const timeline = new Timeline([personasDay]);
        const page = { data: { timeline } };

        return { save, page };
    };

    const loadGame = prepareGame();

    const showAcquired = async ({ canvasElement }) => {
        await userEvent.click(domSearch(canvasElement, "activity button"));
    };

    export { createParameters, loadGame, personasDay, pixieRegistered };
</script>

<Story name="Default" asChild>
    <main>
        <Month days={[personasDay]} />
    </main>
</Story>

<Story
    name="player.level = 7;"
    parameters={createParameters(atLevel7)}
    beforeEach={loadGame}
    asChild
>
    <main>
        <Month days={[personasDay]} />
    </main>
</Story>

<Story
    name="Pixie registered, settings.shouldShowCompleted = true;"
    parameters={createParameters(pixieShown)}
    beforeEach={loadGame}
    asChild
>
    <main>
        <Month days={[personasDay]} />
    </main>
</Story>

<Story
    name="Pixie registered"
    parameters={createParameters(pixieRegistered)}
    beforeEach={loadGame}
    asChild
>
    <main>
        <Month days={[personasDay]} />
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
        <Month days={[personasDay]} />
    </main>
</Story>
