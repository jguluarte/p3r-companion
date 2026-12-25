<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import { april21 } from "@js/schedule/test/fixtures.js";

    import Month from "../schedule/Month.svelte";

    const { Story } = defineMeta({ title: "Text", ...defaultView() });
</script>

<Story name="Titles" asChild>
    <main>
        <Month days={[april21]} />
    </main>
</Story>
