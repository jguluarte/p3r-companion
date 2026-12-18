<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { Game } from "@js/game.svelte.js";

    import GameState from "../GameState.svelte";

    const { Story } = defineMeta({
        title: "GameState",
        component: GameState,
        render: inHeader,
    });
</script>

{#snippet inHeader(args)}
    <app-header>
        <group>
            <GameState {...args} />
        </group>
    </app-header>
{/snippet}

<Story name="GameState" args={{ game: new Game() }} />
