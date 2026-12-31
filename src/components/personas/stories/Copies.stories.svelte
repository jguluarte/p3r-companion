<script module>
    import { userEvent, within } from "storybook/test";
    import { defineMeta } from "@storybook/sveltekit";

    import { defaultView, showScreenFromMenu } from "@viewport";
    import * as fixture from "@js/persona/test/fixtures.js";
    import { copiesByName } from "@js/persona/copy.svelte.js";

    import * as sample from "./copies.js";
    import PersonaDetail from "../PersonaDetail.svelte";
    import {
        loadGame,
        renderPage,
        personaPage,
    } from "./PersonaDetail.stories.svelte";

    const { jackFrost, omoikane, silky } = fixture;

    const save = { persona: Object.keys(sample.registered) };

    function loadCopies({ parameters }) {
        const { data } = parameters.page;

        data.copies = {
            registered: copiesByName(data.personas, sample.registered),
            carried: copiesByName(data.personas, sample.carried),
        };
    }

    function press(scope, name) {
        return userEvent.click(scope.getByRole("button", { name }));
    }

    const pressCard = ({ canvas }) => press(canvas, jackFrost.name);
    const pressUpdate = ({ canvas }) => press(canvas, "Update");

    async function enterPartWay(context) {
        await pressUpdate(context);

        const popup = within(await context.canvas.findByRole("dialog"));

        await press(popup, "Raise level");
        await userEvent.type(popup.getByRole("searchbox"), "res");
    }

    const { Story } = defineMeta({
        title: "personas/detail/copies",
        component: PersonaDetail,
        render: renderPage,
        beforeEach: [loadGame, loadCopies],
        args: { name: jackFrost.name },
        decorators: [showScreenFromMenu],
        ...defaultView({ page: personaPage, save }),
    });
</script>

<Story name="registered, nothing entered" args={{ name: omoikane.name }} />
<Story name="registered copy showing" />
<Story name="default showing" play={pressCard} />
<Story name="entering a copy" play={enterPartWay} />
<Story name="carried, ahead of the registered copy" play={pressUpdate} />
<Story name="carried fresh, not registered" args={{ name: silky.name }} />
