<script module>
    import { expect } from "storybook/test";
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";

    async function isAsWideAsItsScreen({ globals, parameters }) {
        const { options, viewports } = parameters.viewport;
        const screens = { ...options, ...viewports };
        const { styles } = screens[globals.viewport.value];

        await expect(`${window.innerWidth}px`).toBe(styles.width);
    }

    const { Story } = defineMeta({
        title: "storybook/screens",
        tags: ["!dev", "testedOnExtraScreens"],
        ...defaultView(),
    });
</script>

<Story name="The window is as wide as its screen" play={isAsWideAsItsScreen} />
