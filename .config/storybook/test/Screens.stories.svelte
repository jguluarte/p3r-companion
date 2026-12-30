<script module>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/sveltekit";

    import { defaultView } from "@viewport";

    async function matchesItsScreen({ globals, parameters }) {
        const { options } = parameters.viewport;
        const { styles } = options[globals.viewport.value];

        await expect(`${window.innerWidth}px`).toBe(styles.width);
    }

    const { Story } = defineMeta({
        title: "storybook/screens",
        tags: ["!dev", "!test", "iPhone", "iPadPortrait"],
        ...defaultView(),
    });
</script>

<Story name="The window is as wide as its screen" play={matchesItsScreen} />
