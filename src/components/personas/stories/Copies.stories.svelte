<script module>
    import { userEvent } from "storybook/test";
    import { defineMeta } from "@storybook/sveltekit";

    import { defaultView, showScreenFromMenu } from "@viewport";

    import * as copies from "./copies.js";
    import * as fixture from "@js/persona/test/fixtures.js";

    import PersonaDetail from "../PersonaDetail.svelte";
    import {
        loadGame,
        renderPage,
        personaPage,
    } from "./PersonaDetail.stories.svelte";

    const { jackFrost, omoikane, silky } = fixture;

    const save = { persona: Object.keys(copies.registered) };

    async function loadCopies(context) {
        const { data } = context.parameters.page;

        await loadGame(context);
        data.copies = copies;

        return () => {
            delete data.copies;
        };
    }

    const press = (name) => async ({ canvas }) => {
        await userEvent.click(canvas.getByRole("button", { name }));
    };

    const pressCard = press(jackFrost.name);
    const pressCarriedMark = press("Carried");
    const raiseLevel = press("Raise its level");

    async function startEntering(context) {
        const search = context.canvas.getByPlaceholderText("Add a move");

        await raiseLevel(context);
        await userEvent.type(search, "res");
    }

    const { Story } = defineMeta({
        title: "personas/detail/copies",
        component: PersonaDetail,
        render: renderPage,
        beforeEach: loadCopies,
        args: { name: jackFrost.name },
        decorators: [showScreenFromMenu],
        ...defaultView({ page: personaPage, save }),
    });
</script>

<Story name="registered, nothing entered" args={{ name: omoikane.name }} />

<Story name="registered copy showing" />

<Story name="default showing" play={pressCard} />

<Story name="entering a copy" play={startEntering} />

<Story name="carried, ahead of the registered copy" play={pressCarriedMark} />

<Story name="carried fresh, not registered" args={{ name: silky.name }} />
