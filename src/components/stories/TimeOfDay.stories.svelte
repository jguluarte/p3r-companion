<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { Game } from "@js/game.svelte.js";
    import { TIME_OF_DAY } from "@constants";
    import { Activity } from "@js/schedule/schedule.js";
    import { Timeline } from "@js/schedule/timeline.js";

    import Day from "../schedule/Day.svelte";
    import GameState from "../GameState.svelte";

    const { Story } = defineMeta({ title: "Time of day" });

    const times = Object.values(TIME_OF_DAY);

    const date = new Date("2009-04-21");
    const text = "An activity";

    const activityAt = (time) => Activity.fromYAML({ date, time, text });

    const [day] = new Timeline(times.map(activityAt)).days;

    function gameAt(timeOfDay) {
        const game = new Game();
        game.timeOfDay = timeOfDay;

        return game;
    }
</script>

<Story name="In a day" asChild>
    <main>
        <month>
            <Day {day} />
        </month>
    </main>
</Story>

<Story name="Game state" asChild>
    <app-header>
        {#each times as time (time)}
            <group>
                <GameState game={gameAt(time)} />
            </group>
        {/each}
    </app-header>
</Story>
