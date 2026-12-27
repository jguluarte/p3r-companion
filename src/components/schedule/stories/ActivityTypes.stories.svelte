<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { Day } from "@js/schedule/timeline.js";
    import { raw } from "@js/schedule/test/fixtures.js";

    import Month from "../Month.svelte";

    const { Story } = defineMeta({
        title: "schedule/ActivityTypes",
        ...defaultView(),
    });

    const date = new Date("2009-04-21");

    const dayWith = (...evening) => Day.fromYAML({ date, evening });

    const edges = dayWith(
        raw.stayAwake,
        raw.buyTakoyaki,
        raw.storyBattle,
        raw.goIntoBookworms,
    );
    const darkHour = dayWith(raw.reachFloor, raw.reachLevel);
    const rankUps = dayWith(raw.wildDuckBurger, raw.kazushi);
    const bondDayRankup = dayWith(raw.foolRank1);
    const bondDay = dayWith(raw.foolStory, raw.goIntoBookworms);
    const answers = dayWith(raw.kazushi, raw.practiceWithTeammate);
    const job = dayWith(raw.washDishes);
    const requests = dayWith(raw.findKey, raw.readRequests);
    const linkedEpisode = dayWith(raw.junpei);
    const steps = dayWith(raw.streetMusician);

    const checkOffFirst = (main) => main.querySelector("input").checked = true;
</script>

<Story name="Plain, stat, story and Social Link" asChild>
    <main>
        <Month days={[edges]} />
    </main>
</Story>

<Story name="One line completed" asChild>
    <main {@attach checkOffFirst}>
        <Month days={[darkHour]} />
    </main>
</Story>

<Story name="Rank up" asChild>
    <main>
        <Month days={[rankUps]} />
    </main>
</Story>

<Story name="Bond rank up" asChild>
    <main>
        <Month days={[bondDayRankup]} />
    </main>
</Story>

<Story name="Bonds on a plain day" asChild>
    <main>
        <Month days={[bondDay]} />
    </main>
</Story>

<Story name="Answers" asChild>
    <main>
        <Month days={[answers]} />
    </main>
</Story>

<Story name="Part-time job" asChild>
    <main>
        <Month days={[job]} />
    </main>
</Story>

<Story name="Requests" asChild>
    <main>
        <Month days={[requests]} />
    </main>
</Story>

<Story name="Linked Episode" asChild>
    <main>
        <Month days={[linkedEpisode]} />
    </main>
</Story>

<Story name="Steps" asChild>
    <main>
        <Month days={[steps]} />
    </main>
</Story>
