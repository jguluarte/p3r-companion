<script module>
    import personasYaml from "@data/personas.yaml?raw";
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";
    import { Persona } from "@js/persona/persona.js";
    import { Day, Timeline } from "@js/schedule/timeline.js";
    import { raw } from "@js/schedule/test/fixtures.js";
    import { SaveFile } from "@js/core/storage.svelte.js";

    import Month from "../Month.svelte";

    const { Story } = defineMeta({
        title: "Schedule/ActivityTypes/Personas",
        ...defaultView(),
    });

    const date = new Date("2009-04-21");

    const dayWith = (...evening) => Day.fromYAML({ date, evening });

    const everyPersona = Persona.everyFromYAML(personasYaml);
    const byName = new Map(everyPersona.map((p) => [p.name, p]));

    const haveTen = {
        personas: everyPersona
            .filter((p) => Object.keys(p.prerequisites).length === 0)
            .toSorted((a, b) => a.level - b.level)
            .slice(0, 10)
            .map((p) => p.name),
    };

    const personas = dayWith(raw.havePixie);
    const registering = dayWith(haveTen, raw.fuseOmoikane);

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
    name="Acquired, settings.shouldShowCompleted = true"
    parameters={acquired(pixieShown)}
    asChild
>
    <main>
        <Month days={[registering]} />
    </main>
</Story>

<Story name="Acquired, hidden" parameters={acquired(pixieRegistered)} asChild>
    <main>
        <Month days={[registering]} />
    </main>
</Story>
