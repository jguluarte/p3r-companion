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

    const pixieRegistered = { persona: ["Pixie"] };
    const pixieShown = { ...pixieRegistered, show_completed: true };
    const atLevel7 = { player_level: 7 };

    const createParameters = (save) => {
        const timeline = new Timeline([personasDay]);
        const page = { data: { timeline } };

        return { save, page };
    };

    const showAcquired = async ({ canvasElement }) => {
        await userEvent.click(domSearch(canvasElement, "activity button"));
    };

    export { createParameters, personasDay, pixieRegistered };
</script>

<Story name="!compendium.has(pixie)" asChild>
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
    name="compendium.register(pixie); settings.shouldShowCompleted = true;"
    parameters={createParameters(pixieShown)}
    asChild
>
    <main>
        <Month days={[personasDay]} />
    </main>
</Story>

<Story
    name="compendium.register(pixie);"
    parameters={createParameters(pixieRegistered)}
    asChild
>
    <main>
        <Month days={[personasDay]} />
    </main>
</Story>

<Story
    name="compendium.register(pixie); showing completed on its activity"
    parameters={createParameters(pixieRegistered)}
    play={showAcquired}
    asChild
>
    <main>
        <Month days={[personasDay]} />
    </main>
</Story>
