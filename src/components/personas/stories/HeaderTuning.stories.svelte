<script module>
    import personasYaml from "@data/personas.yaml?raw";
    import { innerWidth } from "svelte/reactivity/window";
    import { useRef, useGlobals } from "storybook/preview-api";
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import "./header-tuning.scss";

    import { Persona } from "@js/persona/persona.js";
    import { smallTablet, menuScreens, defaultView } from "@viewport";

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

    const phoneWide = 520;
    const tabletWide = 1080;

    const headerAsShipped = {
        nameSize: 34,
        nameWrap: "wrap",
        columnGap: 16,
        nameColumn: "auto",
        profileColumn: "minmax(min-content, 1fr)",
        rowBaseline: "first",
        labelPlacement: "beside",
        heartItemOnItsOwnLine: false,
        stackUnder: phoneWide,
        phoneUnder: phoneWide,
    };

    const choices = (options) => ({ control: "select", options });
    const range = (min, max, step) => ({
        control: { type: "range", min, max, step },
    });

    const text = { control: "text" };
    const toggle = { control: "boolean" };
    const widthInTheRow = range(phoneWide, tabletWide, 4);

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
        nameSize: range(24, 40, 1),
        nameWrap: choices(["wrap", "balance", "pretty"]),
        columnGap: range(0, 40, 2),
        nameColumn: text,
        profileColumn: text,
        rowBaseline: choices(["first", "last"]),
        labelPlacement: choices(["beside", "above"]),
        heartItemOnItsOwnLine: toggle,
        stackUnder: widthInTheRow,
        phoneUnder: widthInTheRow,
    };

    class HeaderTuning {
        #args;

        constructor(args) {
            this.#args = args;
        }

        layoutAt(width) {
            const { stackUnder, phoneUnder } = this.#args;

            if (width < phoneUnder) return "phone";
            if (width < stackUnder) return "stack";

            return "row";
        }

        get css() {
            const blocks = [
                this.#row,
                this.#heartItem,
                this.#labels,
                this.#stack,
                this.#phone,
            ];

            return blocks.filter(Boolean).join("\n\n");
        }

        get #row() {
            const { columnGap, nameColumn, profileColumn } = this.#args;
            const { nameSize, nameWrap, rowBaseline } = this.#args;

            return `persona {
    column-gap: ${columnGap}px;
    grid-template:
        "nameplate profile tabs" auto
        "panel panel panel" minmax(0, 1fr)
        / ${nameColumn} ${profileColumn} auto;
}

nameplate {
    font-size: ${nameSize}px;
}

name {
    text-wrap: ${nameWrap};
}

nameplate,
profile {
    align-self: ${rowBaseline} baseline;
}`;
        }

        get #heartItem() {
            if (!this.#args.heartItemOnItsOwnLine) return "";

            return `heart-item {
    flex-basis: 100%;
}`;
        }

        get #labels() {
            if (this.#args.labelPlacement === "beside") return "";

            return `level value {
    display: block;
}

heart-item {
    flex-direction: column;
    align-items: start;
    gap: 0;
}`;
        }

        get #stack() {
            const { stackUnder, phoneUnder } = this.#args;

            if (stackUnder <= phoneUnder) return "";

            return `@include narrower-than(${stackUnder}px) {
    grid-template:
        "nameplate nameplate" auto
        "profile tabs" auto
        "panel panel" minmax(0, 1fr)
        / minmax(0, 1fr) auto;
}`;
        }

        get #phone() {
            const { phoneUnder, columnGap } = this.#args;

            if (phoneUnder <= phoneWide) return "";

            return `@include narrower-than(${phoneUnder}px) {
    grid-template:
        "header" auto
        "tabs" auto
        "panel" minmax(0, 1fr)
        / minmax(0, 1fr);

    header {
        grid-area: header;
        display: flex;
        flex-wrap: wrap;
        column-gap: ${columnGap}px;
    }

    nameplate,
    profile {
        align-self: last baseline;
    }

    profile {
        display: grid;
        grid-template-columns: 1fr auto;
        justify-items: end;
        margin-inline-start: auto;
    }

    heart-item {
        grid-column: 1 / -1;
    }
}`;
        }
    }

    const onASmallTablet = { value: "smallTablet", isRotated: false };

    function opensOnASmallTablet(story) {
        const [, updateGlobals] = useGlobals();
        const opening = useRef(true);

        if (opening.current) updateGlobals({ viewport: onASmallTablet });

        opening.current = false;

        return story();
    }

    const { Story } = defineMeta({
        title: "personas/detail/tuning",
        component: PersonaDetail,
        beforeEach: loadGame,
        decorators: [opensOnASmallTablet],
        ...defaultView({
            sveltekit_experimental: { state: { page: personaPage } },
            viewport: { options: { smallTablet, ...menuScreens } },
        }),
    });
</script>

{#snippet headerTuning(args)}
    {@const tuning = new HeaderTuning(args)}

    <header-tuning
        data-layout={tuning.layoutAt(innerWidth.current)}
        data-label-placement={args.labelPlacement}
        data-heart-item-on-its-own-line={args.heartItemOnItsOwnLine || null}
        style:--name-size="{args.nameSize}px"
        style:--name-wrap={args.nameWrap}
        style:--column-gap="{args.columnGap}px"
        style:--name-column={args.nameColumn}
        style:--profile-column={args.profileColumn}
        style:--row-baseline={args.rowBaseline}
    >
        {@render onItsPage(args)}

        <readout><pre>{tuning.css}</pre></readout>
    </header-tuning>
{/snippet}

<Story
    name="Header row"
    template={headerTuning}
    args={{ name: longestName, ...headerAsShipped }}
    argTypes={headerControls}
/>
