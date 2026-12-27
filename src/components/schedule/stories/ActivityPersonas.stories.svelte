<script module>
    import personasYaml from "@data/personas.yaml?raw";
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";
    import { Persona } from "@js/persona/persona.js";
    import { Timeline } from "@js/schedule/timeline.js";
    import { SaveFile } from "@js/core/storage.svelte.js";
    import {
        dayOf,
        firstLine,
        dayOfFirst,
        scheduleLines,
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

    const personas = dayOfFirst(isPersonasLine);

    const { date } = firstLine(isPersonasLine);
    const isOnThatNight = (entry) =>
        entry.date.getTime() === date.getTime() &&
        isCompendiumLine(entry.line);

    const registering = dayOf(...scheduleLines.filter(isOnThatNight));

    const pixieRegistered = { persona: ["Pixie"] };
    const pixieShown = { ...pixieRegistered, show_completed: true };

    const acquired = (save) => {
        const saveFile = new SaveFile({ save });
        const game = new Game({ saveFile, schedule: registering.activities });
        const timeline = new Timeline([registering]);
        const page = { data: { game, timeline, personas: byName } };

        return { sveltekit_experimental: { state: { page } } };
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
    asChild
>
    <main>
        <Month days={[registering]} />
    </main>
</Story>

<Story name="Pixie registered" parameters={acquired(pixieRegistered)} asChild>
    <main>
        <Month days={[registering]} />
    </main>
</Story>
