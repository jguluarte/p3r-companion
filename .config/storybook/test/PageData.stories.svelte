<script module>
    import { expect, fn, userEvent } from "storybook/test";
    import { defineMeta } from "@storybook/sveltekit";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";
    import { jackFrost } from "@js/persona/test/fixtures.js";

    import Header from "@components/Header.svelte";
    import {
        loadGame,
        detailPage,
        personaPage,
    } from "@components/personas/stories/PersonaDetail.stories.svelte";

    const onComponentError = fn();

    const showingPersonaPage = {
        page: personaPage,
    };

    async function keepsItsPageData(context) {
        const { data } = page;

        await context.applyBeforeEach(context);

        await expect(page.data).toBe(data);
        await expect(onComponentError).not.toHaveBeenCalled();
    }

    async function registerJackFrost(context) {
        const { canvas } = context;
        const findButton = (name) => canvas.getByRole("button", { name });

        const cardButton = findButton(jackFrost.name);
        const card = cardButton.closest("compendium-card");

        await context.applyBeforeEach(context);

        await userEvent.click(cardButton);
        await userEvent.click(findButton("Register"));

        await expect(card).toHaveAccessibleName("Registered");
    }

    const { Story } = defineMeta({
        title: "storybook/pageData",
        tags: ["!dev"],
        ...defaultView(),
    });
</script>

<script>
    const { personas } = page.data;
</script>

<Story
    name="Set up again, as picking a screen does"
    play={keepsItsPageData}
    asChild
>
    <svelte:boundary onerror={onComponentError}>
        <Header game={page.data.game} />
    </svelte:boundary>
</Story>

<Story
    name="Set up again, then registering Jack Frost"
    parameters={showingPersonaPage}
    beforeEach={loadGame}
    play={registerJackFrost}
    asChild
>
    {@render detailPage(personas.get(jackFrost.name))}
</Story>
