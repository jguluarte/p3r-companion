<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { Timeline } from "@js/schedule/timeline.js";
    import {
        scheduleEntries,
        findScheduleDay,
        findScheduleEntry,
        createScheduleDay,
    } from "@js/schedule/test/fixtures.js";

    import Month from "../Month.svelte";
    import { setUpGame } from "@components/stories/game.js";

    const { Story } = defineMeta({
        title: "schedule/activity/personas",
        ...defaultView(),
    });

    const isPersonasLine = (line) => "personas" in line;
    const isCompendiumLine = (line) => isPersonasLine(line) || "fusions" in line;

    const personas = findScheduleDay(isPersonasLine);

    const { date } = findScheduleEntry(isPersonasLine);
    const isOnThatNight = (entry) =>
        entry.date.getTime() === date.getTime() &&
        isCompendiumLine(entry.line);

    const registering = createScheduleDay(
        ...scheduleEntries.filter(isOnThatNight),
    );

    const pixieRegistered = { persona: ["Pixie"] };
    const pixieShown = { ...pixieRegistered, show_completed: true };

    const acquired = (save) => {
        const timeline = new Timeline([registering]);
        const page = { data: { timeline } };

        return {
            save,
            personas: [],
            sveltekit_experimental: { state: { page } },
        };
    };
</script>

<Story name="Default" asChild>
    <main>
        <Month days={[personas]} />
    </main>
</Story>

<Story
    name="Pixie registered, settings.shouldShowCompleted = true;"
    parameters={acquired(pixieShown)}
    beforeEach={setUpGame({ schedule: registering.activities })}
    asChild
>
    <main>
        <Month days={[registering]} />
    </main>
</Story>

<Story
    name="Pixie registered"
    parameters={acquired(pixieRegistered)}
    beforeEach={setUpGame({ schedule: registering.activities })}
    asChild
>
    <main>
        <Month days={[registering]} />
    </main>
</Story>
