<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { Game } from "@js/game.svelte.js";
    import { TIME_OF_DAY } from "@constants";

    import GameState from "../GameState.svelte";

    const { Story } = defineMeta({ title: "Time of day" });

    const times = Object.values(TIME_OF_DAY);

    function gameAt(timeOfDay) {
        const game = new Game();
        game.timeOfDay = timeOfDay;

        return game;
    }
</script>

<Story name="Day header" asChild>
    <main>
        <month>
            <day>
                {#each times as time (time)}
                    <time-of-day data-time={time}>
                        <header>{time}</header>
                    </time-of-day>
                {/each}
            </day>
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
