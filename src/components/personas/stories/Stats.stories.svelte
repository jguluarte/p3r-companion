<script module>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import * as fixture from "@js/persona/test/fixtures.js";

    import Stats from "../Stats.svelte";

    const { Story } = defineMeta({
        title: "Personas/Stats",
        component: Stats,
        render: inPersonaLayout,
        play: showsEveryStat,
        ...defaultView(),
    });

    async function showsEveryStat({ canvas, canvasElement }) {
        const persona = canvasElement.querySelector("persona");
        const { right } = persona.getBoundingClientRect();
        const attributes = canvas.getAllByRole("img");

        await expect(attributes).toHaveLength(5);

        for (const attribute of attributes) {
            const bar = attribute.querySelector("bar").getBoundingClientRect();

            await expect(bar.width).toBeGreaterThan(0);
            await expect(bar.right).toBeLessThanOrEqual(right);
        }
    }
</script>

{#snippet inPersonaLayout(args)}
    <main>
        <persona data-arcana={args.persona.arcana}>
            <identity>
                <Stats {...args} />
            </identity>

            <battle>
                <Stats {...args} />
            </battle>
        </persona>
    </main>
{/snippet}

<Story name="Default" args={{ persona: fixture.pixie }} />
<Story name="Scale of 20" args={{ persona: fixture.arsene }} />
