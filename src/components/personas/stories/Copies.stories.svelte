<script module>
    import { userEvent } from "storybook/test";
    import { defineMeta } from "@storybook/sveltekit";

    import { defaultView } from "@viewport";
    import * as fixture from "@js/persona/test/fixtures.js";
    import { domSearch } from "@components/stories/test-case.js";

    import * as sample from "./copies.js";
    import PersonaDetail from "../PersonaDetail.svelte";
    import { Copy, carried, registered } from "../copy.svelte.js";
    import {
        loadGame,
        renderPage,
        personaPage,
    } from "./PersonaDetail.stories.svelte";

    const { jackFrost, omoikane, silky } = fixture;

    const sampleRegistered = {
        save: { persona: Object.keys(sample.registered) },
    };

    export { loadCopies, sampleRegistered };

    const createCopies = (entered, personas) =>
        Object.entries(entered).map(
            ([name, copy]) => new Copy(personas.get(name), copy),
        );

    function loadCopies({ parameters }) {
        const { personas } = parameters.page.data;

        for (const copy of createCopies(sample.registered, personas)) {
            registered.add(copy);
        }

        for (const copy of createCopies(sample.carried, personas)) {
            carried.add(copy);
        }

        return clearCopies;
    }

    function clearCopies() {
        registered.clear();
        carried.clear();
    }

    async function pressCard({ canvasElement }) {
        const card = domSearch(canvasElement, "nameplate compendium-card");

        await userEvent.click(domSearch(card, "button"));
    }

    async function openCarriedCopy({ canvas }) {
        const name = `Open ${jackFrost.name}`;

        await userEvent.click(canvas.getByRole("button", { name }));
    }

    async function raiseLevelAndAddMove(story) {
        const { canvas } = story;

        const press = (name) =>
            userEvent.click(canvas.getByRole("button", { name }));

        await openCarriedCopy(story);
        await press("Raise its level");
        await press("Add a move");
    }

    const { Story } = defineMeta({
        title: "personas/detail/copies",
        excludeStories: ["loadCopies", "sampleRegistered"],
        component: PersonaDetail,
        render: renderPage,
        beforeEach: [loadGame, loadCopies],
        args: { name: jackFrost.name },
        ...defaultView({
            page: personaPage,
            ...sampleRegistered,
        }),
    });
</script>

<Story name="registered, nothing entered" args={{ name: omoikane.name }} />

<Story name="registered copy showing" />

<Story name="default showing" play={pressCard} />

<Story name="entering a copy" play={raiseLevelAndAddMove} />

<Story name="carried, ahead of the registered copy" play={openCarriedCopy} />

<Story name="carried fresh, not registered" args={{ name: silky.name }} />
