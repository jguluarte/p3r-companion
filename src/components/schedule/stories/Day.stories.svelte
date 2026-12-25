<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { Game } from "@js/core/game.svelte.js";
    import { april21, april28 } from "@js/schedule/test/fixtures.js";

    import Day from "../Day.svelte";

    const game = new Game({ schedule: april21.activities });
    const onApril21 = { state: { page: { data: { game } } } };

    const { Story } = defineMeta({
        title: "Schedule/Day",
        component: Day,
        render: inMonth,
        ...defaultView(),
    });
</script>

{#snippet inMonth(args)}
    <main>
        <month>
            <Day {...args} />
        </month>
    </main>
{/snippet}

<Story name="Activities" args={{ day: april21 }} />
<Story name="Social Link" args={{ day: april28 }} />

<Story
    name="Today"
    args={{ day: april21 }}
    parameters={{ sveltekit_experimental: onApril21 }}
/>
