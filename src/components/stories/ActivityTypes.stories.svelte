<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { Game } from "@js/core/game.svelte.js";
    import { Day } from "@js/schedule/timeline.js";
    import { raw } from "@js/schedule/test/fixtures.js";

    import Month from "../schedule/Month.svelte";

    const { Story } = defineMeta({ title: "Activity types" });

    const date = new Date("2009-04-21");

    const dayWith = (...evening) => Day.fromYAML({ date, evening });

    const edges = dayWith(
        raw.stayAwake,
        raw.buyWeapons,
        raw.buyTakoyaki,
        raw.storyBattle,
        raw.sellMaterials,
        raw.goIntoBookworms,
    );
    const darkHour = dayWith(raw.reachFloor, raw.reachLevel);
    const rankUps = dayWith(raw.wildDuckBurger, raw.kazushi);
    const personas = dayWith(raw.havePixie, raw.fuseOmoikane);

    const checkOffFirst = (main) => main.querySelector("input").checked = true;

    const showAcquired = (main) =>
        main.querySelector("activity > button").click();

    const withRegistered = (...names) => {
        const game = new Game(Game.load().personas, names);
        const page = { data: { game } };

        return { sveltekit_experimental: { state: { page } } };
    };
</script>

<Story name="Edges" asChild>
    <main>
        <Month days={[edges]} />
    </main>
</Story>

<Story name="Checked off" asChild>
    <main {@attach checkOffFirst}>
        <Month days={[darkHour]} />
    </main>
</Story>

<Story name="Rank up" asChild>
    <main>
        <Month days={[rankUps]} />
    </main>
</Story>

<Story name="Personas" asChild>
    <main>
        <Month days={[personas]} />
    </main>
</Story>

<Story name="Persona checked off" parameters={withRegistered("Pixie")} asChild>
    <main {@attach showAcquired}>
        <Month days={[personas]} />
    </main>
</Story>

<Story name="Personas acquired" parameters={withRegistered("Pixie")} asChild>
    <main>
        <Month days={[personas]} />
    </main>
</Story>
