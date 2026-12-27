<script module>
    import personasYaml from "@data/personas.yaml?raw";
    import { useRef, useGlobals } from "storybook/preview-api";
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { Persona } from "@js/persona/persona.js";
    import { defaultView } from "@viewport";

    import PersonaDetail from "../PersonaDetail.svelte";
    import {
        loadGame,
        onItsPage,
        personaPage,
    } from "./PersonaDetail.stories.svelte";

    const everyPersona = Persona.everyFromYAML(personasYaml);

    const longest = (personas, lengthOf) =>
        personas.reduce((one, other) =>
            lengthOf(other) > lengthOf(one) ? other : one);

    const nameLength = ({ name }) => name.length;
    const wordLength = ({ name }) =>
        Math.max(...name.split(/\s|-/).map((word) => word.length));
    const heartItemLength = ({ heartItem = "" }) => heartItem.length;

    const longestName = longest(everyPersona, nameLength).name;
    const longestWord = longest(everyPersona, wordLength).name;
    const longestHeartItem = longest(everyPersona, heartItemLength).name;

    const headerGrid = `@media (520px <= width < 1080px) {
    main > persona {
        column-gap: 16px;
        grid-template:
            "nameplate profile tabs" auto
            "panel panel panel" minmax(0, 1fr)
            / auto minmax(min-content, 1fr) auto;
    }

    main > persona > identity nameplate {
        grid-area: nameplate;
        align-self: baseline;
    }

    main > persona > identity profile {
        grid-area: profile;
        align-self: baseline;
    }

    main > persona > tablist {
        grid-area: tabs;
        align-self: end;
    }

    main > persona > battle,
    main > persona > fusions,
    main > persona > prerequisites {
        grid-area: panel;
    }
}`;

    const headerElements = `CSS added after the page's own. It opens with
the header's grid as the page sets it from 520 to 1080 wide. A rule wins
over the page's when its selector is the one listed here:

- \`main > persona\`: the grid
- \`main > persona > identity nameplate\`: the card and the name
- \`main > persona > identity nameplate compendium-card\`
- \`main > persona > identity name\`
- \`main > persona > identity profile\`: Arcana, Level, heart item
- \`main > persona > identity arcana\`
- \`main > persona > identity level\`, \`… level value\`
- \`main > persona > identity heart-item\`, \`… heart-item title\`,
  \`… heart-item item\`
- \`main > persona > tablist\`, \`main > persona > tablist button\`
- \`main > persona > battle\`, \`… > fusions\`, \`… > prerequisites\``;

    const personaNames = {
        options: [longestName, longestWord, longestHeartItem, "Jack Frost"],
        control: {
            type: "select",
            labels: {
                [longestName]: "the longest name",
                [longestWord]: "the longest word",
                [longestHeartItem]: "the longest heart item",
            },
        },
    };

    const headerControls = {
        name: personaNames,
        css: { control: "text", description: headerElements },
        width: { control: { type: "range", min: 360, max: 1080, step: 10 } },
    };

    function framesThePageAtItsWidth(story, { args }) {
        const [, updateGlobals] = useGlobals();
        const framedWidth = useRef();

        if (framedWidth.current !== args.width) {
            const value = `${args.width}-100pct`;

            updateGlobals({ viewport: { value, isRotated: false } });
        }

        framedWidth.current = args.width;

        return story();
    }

    const { Story } = defineMeta({
        title: "personas/detail/tuning",
        component: PersonaDetail,
        beforeEach: loadGame,
        decorators: [framesThePageAtItsWidth],
        ...defaultView({
            sveltekit_experimental: { state: { page: personaPage } },
        }),
    });
</script>

{#snippet headerTuning(args)}
    <svelte:element this={"style"}>{args.css}</svelte:element>

    {@render onItsPage(args)}
{/snippet}

<Story
    name="Header row"
    template={headerTuning}
    args={{ name: longestName, css: headerGrid, width: 600 }}
    argTypes={headerControls}
/>
