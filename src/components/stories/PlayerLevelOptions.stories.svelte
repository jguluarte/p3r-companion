<script module>
    import { defineMeta } from "@storybook/sveltekit";

    import { TIME_OF_DAY } from "@constants";
    import { Player } from "@js/core/storage.svelte.js";
    import { defaultView } from "@viewport";

    import GameState from "../GameState.svelte";
    import PlayerLevel from "../PlayerLevel.svelte";
    import "./player-level-options.scss";

    const names = [
        "today's, with equal segments",
        "like the date box",
        "the number set in",
        "short lines, gold signs",
    ];

    const unsaved = () => {};

    const options = names.map((name) => ({
        name,
        player: new Player({ player_level: 12 }, unsaved),
    }));

    const game = {
        date: new Date(2009, 11, 12),
        timeOfDay: TIME_OF_DAY.after_school,
    };

    const { Story } = defineMeta({
        title: "header/level options",
        ...defaultView(),
    });
</script>

{#snippet everyOption()}
    {#each options as { name, player }, index (name)}
        {@const number = index + 1}

        <look data-option={number}>
            <header>{number}. {name}</header>

            <app-header>
                <group>
                    <GameState {game} />
                    <PlayerLevel {player} />
                </group>
            </app-header>
        </look>
    {/each}
{/snippet}

<Story name="four looks" template={everyOption} />
