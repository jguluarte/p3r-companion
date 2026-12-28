<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";
    import { ARCANA, ACTIVITY_TYPES } from "@constants";
    import { createDay } from "@js/schedule/test/fixtures.js";

    import { renderDays } from "../Activity.stories.svelte";

    const { Story } = defineMeta({
        title: "schedule/tags/arcana",
        render: renderDays,
        ...defaultView(),
    });

    const text = "A Social Link event";

    const createLine = (arcana) => ({
        type: ACTIVITY_TYPES.SOCIAL,
        arcana,
        text,
    });

    const createTaggedDay = (...arcanas) =>
        createDay(...arcanas.map(createLine));
</script>

<Story name="All" asChild>
    {@render renderDays({
        days: [createTaggedDay(...page.data.arcana.keys())],
    })}
</Story>
<Story name="Fool" args={{ days: [createTaggedDay(ARCANA.fool)] }} />
<Story name="Magician" args={{ days: [createTaggedDay(ARCANA.magician)] }} />
<Story name="Priestess" args={{ days: [createTaggedDay(ARCANA.priestess)] }} />
<Story name="Empress" args={{ days: [createTaggedDay(ARCANA.empress)] }} />
<Story name="Emperor" args={{ days: [createTaggedDay(ARCANA.emperor)] }} />
<Story
    name="Hierophant"
    args={{ days: [createTaggedDay(ARCANA.hierophant)] }}
/>
<Story name="Lovers" args={{ days: [createTaggedDay(ARCANA.lovers)] }} />
<Story name="Chariot" args={{ days: [createTaggedDay(ARCANA.chariot)] }} />
<Story name="Justice" args={{ days: [createTaggedDay(ARCANA.justice)] }} />
<Story name="Hermit" args={{ days: [createTaggedDay(ARCANA.hermit)] }} />
<Story name="Fortune" args={{ days: [createTaggedDay(ARCANA.fortune)] }} />
<Story name="Strength" args={{ days: [createTaggedDay(ARCANA.strength)] }} />
<Story
    name="Hanged Man"
    args={{ days: [createTaggedDay(ARCANA["hanged man"])] }}
/>
<Story name="Death" args={{ days: [createTaggedDay(ARCANA.death)] }} />
<Story
    name="Temperance"
    args={{ days: [createTaggedDay(ARCANA.temperance)] }}
/>
<Story name="Devil" args={{ days: [createTaggedDay(ARCANA.devil)] }} />
<Story name="Tower" args={{ days: [createTaggedDay(ARCANA.tower)] }} />
<Story name="Star" args={{ days: [createTaggedDay(ARCANA.star)] }} />
<Story name="Moon" args={{ days: [createTaggedDay(ARCANA.moon)] }} />
<Story name="Sun" args={{ days: [createTaggedDay(ARCANA.sun)] }} />
<Story name="Judgement" args={{ days: [createTaggedDay(ARCANA.judgement)] }} />
<Story name="Aeon" args={{ days: [createTaggedDay(ARCANA.aeon)] }} />
