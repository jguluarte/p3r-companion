<script module>
    import { defineMeta } from "@storybook/sveltekit";

    import { defaultView } from "@viewport";
    import { Persona } from "@js/persona/persona.js";
    import { PersonaCopy } from "@js/persona/copy.svelte.js";
    import * as fixture from "@js/persona/test/fixtures.js";

    import Moveset from "../Moveset.svelte";

    const { Story } = defineMeta({
        title: "personas/detail/moveset",
        component: Moveset,
        render: renderMoveset,
        ...defaultView(),
    });

    const everyType = Persona.fromYAML({
        ...fixture.raw.jackFrost,
        moveset: {
            innate: ["Power Slash", "Sonic Punch", "Single Shot"],
            5: ["Agi", "Bufu", "Zio", "Garu"],
            10: ["Kouha", "Eiha", "Life Drain"],
            15: ["Pulinpa", "Dia", "Tarukaja", "Ice Boost"],
        },
    });

    const registered = PersonaCopy.fromDefault(fixture.jackFrost);

    registered.learn("Mabufu");

    const copy = new PersonaCopy(registered.saved);

    copy.learn("Sonic Punch");
    copy.learn("Dia");
</script>

{#snippet renderMoveset(args)}
    <main>
        <persona data-arcana={args.persona.arcana}>
            <battle>
                <Moveset {...args} />
            </battle>
        </persona>
    </main>
{/snippet}

<Story name="Default" args={{ persona: fixture.jackFrost }} />
<Story name="All types" args={{ persona: everyType }} />
<Story
    name="!copy.knows(sonicPunch)"
    args={{ persona: fixture.jackFrost, copy: registered, registered }}
/>
<Story
    name="!registered.knows(sonicPunch)"
    args={{ persona: fixture.jackFrost, copy, registered }}
/>
