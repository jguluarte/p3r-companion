<script module>
    import { defineMeta } from "@storybook/sveltekit";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";
    import { ARCANA, ACTIVITY_TYPES } from "@constants";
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
<Story name="Fool" args={{ days: [createArcanaDay(ARCANA.fool)] }} />
<Story name="Magician" args={{ days: [createArcanaDay(ARCANA.magician)] }} />
<Story name="Priestess" args={{ days: [createArcanaDay(ARCANA.priestess)] }} />
<Story name="Empress" args={{ days: [createArcanaDay(ARCANA.empress)] }} />
<Story name="Emperor" args={{ days: [createArcanaDay(ARCANA.emperor)] }} />
<Story
    name="Hierophant"
    args={{ days: [createArcanaDay(ARCANA.hierophant)] }}
/>
<Story name="Lovers" args={{ days: [createArcanaDay(ARCANA.lovers)] }} />
<Story name="Chariot" args={{ days: [createArcanaDay(ARCANA.chariot)] }} />
<Story name="Justice" args={{ days: [createArcanaDay(ARCANA.justice)] }} />
<Story name="Hermit" args={{ days: [createArcanaDay(ARCANA.hermit)] }} />
<Story name="Fortune" args={{ days: [createArcanaDay(ARCANA.fortune)] }} />
<Story name="Strength" args={{ days: [createArcanaDay(ARCANA.strength)] }} />
<Story
    name="Hanged Man"
    args={{ days: [createArcanaDay(ARCANA["hanged man"])] }}
/>
<Story name="Death" args={{ days: [createArcanaDay(ARCANA.death)] }} />
<Story
    name="Temperance"
    args={{ days: [createArcanaDay(ARCANA.temperance)] }}
/>
<Story name="Devil" args={{ days: [createArcanaDay(ARCANA.devil)] }} />
<Story name="Tower" args={{ days: [createArcanaDay(ARCANA.tower)] }} />
<Story name="Star" args={{ days: [createArcanaDay(ARCANA.star)] }} />
<Story name="Moon" args={{ days: [createArcanaDay(ARCANA.moon)] }} />
<Story name="Sun" args={{ days: [createArcanaDay(ARCANA.sun)] }} />
<Story name="Judgement" args={{ days: [createArcanaDay(ARCANA.judgement)] }} />
<Story name="Aeon" args={{ days: [createArcanaDay(ARCANA.aeon)] }} />
