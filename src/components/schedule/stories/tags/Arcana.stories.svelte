<script module>
    import { defineMeta } from "@storybook/sveltekit";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";
    import { ACTIVITY_TYPES } from "@constants";
    import { createDay } from "@js/schedule/test/fixtures.js";

    import { renderDays } from "../Activity.stories.svelte";
    import { prepareGame } from "@components/stories/game.js";

    const { Story } = defineMeta({
        title: "schedule/tags/arcana",
        render: renderDays,
        beforeEach: prepareGame(),
        ...defaultView({ save: { show_all_social: true } }),
    });

    const text = "A Social Link event";

    const createRawActivity = (arcana) => ({
        type: ACTIVITY_TYPES.SOCIAL,
        arcana,
        text,
    });

    const createArcanaDay = (...arcanas) =>
        createDay(...arcanas.map(createRawActivity));
</script>

<Story name="All" asChild>
    {@render renderDays({
        days: [createArcanaDay(...page.data.arcana.keys())],
    })}
</Story>
