<script module>
    import { expect, fn } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import Header from "@components/Header.svelte";

    const onComponentError = fn();

    async function keepsItsPageData(context) {
        const { data } = page;

        await context.applyBeforeEach(context);

        await expect(page.data).toBe(data);
        await expect(onComponentError).not.toHaveBeenCalled();
    }

    const { Story } = defineMeta({
        title: "storybook/pageData",
        tags: ["!dev"],
    });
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
