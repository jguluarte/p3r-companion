<script module>
    import { userEvent } from "storybook/test";
    import { defineMeta } from "@storybook/sveltekit";

    import { defaultView } from "@viewport";
    import { Timeline } from "@js/schedule/timeline.js";
    import { findScheduleDay } from "@js/schedule/test/fixtures.js";

    import Month from "../Month.svelte";
    import { domSearch } from "@components/stories/test-case.js";

    const { Story } = defineMeta({
        title: "schedule/activity/personas",
        ...defaultView(),
    });

    const hasPersonas = (rawActivity) => "personas" in rawActivity;

    const personasDay = findScheduleDay(hasPersonas);

    const pixieSave = { persona: ["Pixie"] };
    const pixieShown = { ...pixieSave, show_completed: true };
    const atLevel7 = { player_level: 7 };

    const createParameters = (save) => {
        const timeline = new Timeline([personasDay]);
        const page = { data: { timeline } };

        return { save, page };
    };

    const showAcquired = async ({ canvasElement }) => {
        await userEvent.click(domSearch(canvasElement, "activity button"));
    };

    export { createParameters, personasDay, pixieSave };
</script>

<Story name="Default" asChild>
    <main>
        <Month days={[personasDay]} />
    </main>
</Story>

<Story
    name="player.level = 7;"
    parameters={createParameters(atLevel7)}
    asChild
>
    <main>
        <Month days={[personasDay]} />
    </main>
</Story>

<Story
    name="Pixie registered, settings.shouldShowCompleted = true;"
    parameters={createParameters(pixieShown)}
    asChild
>
    <main>
        <Month days={[personasDay]} />
    </main>
</Story>

<Story
    name="Pixie registered"
    parameters={createParameters(pixieSave)}
    asChild
>
    <main>
        <Month days={[personasDay]} />
    </main>
</Story>

<Story
    name="Pixie registered, showing completed on its activity"
    parameters={createParameters(pixieSave)}
    play={showAcquired}
    asChild
>
    <main>
        <Month days={[personasDay]} />
    </main>
</Story>
