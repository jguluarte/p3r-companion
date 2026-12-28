<script module>
    import personasYaml from "@data/personas.yaml?raw";
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";
    import { Persona } from "@js/persona/persona.js";
    import { Timeline } from "@js/schedule/timeline.js";
    import { SaveFile } from "@js/core/storage.svelte.js";
    import {
        scheduleEntries,
        findScheduleDay,
        findScheduleEntry,
        createScheduleDay,
    } from "@js/schedule/test/fixtures.js";

    import Month from "../Month.svelte";

    const { Story } = defineMeta({
        title: "schedule/activity/personas",
        ...defaultView(),
    });

    const everyPersona = Persona.everyFromYAML(personasYaml);
    const byName = new Map(everyPersona.map((p) => [p.name, p]));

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

    function loadGame({ parameters }) {
        const { data } = parameters.sveltekit_experimental.state.page;
        const saveFile = new SaveFile({ save: parameters.save });

        data.game = new Game({ saveFile, schedule: registering.activities });
    }

    const acquired = (save) => {
        const timeline = new Timeline([registering]);
        const page = { data: { timeline, personas: byName } };

        return { save, sveltekit_experimental: { state: { page } } };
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
    beforeEach={loadGame}
    asChild
>
    <main>
        <Month days={[registering]} />
    </main>
</Story>

<Story
    name="Pixie registered"
    parameters={acquired(pixieRegistered)}
    beforeEach={loadGame}
    asChild
>
    <main>
        <Month days={[registering]} />
    </main>
</Story>
