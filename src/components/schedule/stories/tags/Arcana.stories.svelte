<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";
    import { ACTIVITY_TYPES } from "@constants";
    import { dayWith } from "@js/schedule/test/fixtures.js";

    import { onTheirDays } from "../Activity.stories.svelte";

    const { Story } = defineMeta({
        title: "schedule/tags/arcana",
        render: onTheirDays,
        ...defaultView(),
    });

    const text = "A Social Link event";

    const entryOf = (arcana) => ({ type: ACTIVITY_TYPES.SOCIAL, arcana, text });

    const days = (...arcanas) => ({
        days: [dayWith(...arcanas.map(entryOf))],
    });
</script>

<Story name="All" asChild>
    {@render onTheirDays(days(...page.data.arcana.keys()))}
</Story>
<Story name="Fool" args={days("fool")} />
<Story name="Magician" args={days("magician")} />
<Story name="Priestess" args={days("priestess")} />
<Story name="Empress" args={days("empress")} />
<Story name="Emperor" args={days("emperor")} />
<Story name="Hierophant" args={days("hierophant")} />
<Story name="Lovers" args={days("lovers")} />
<Story name="Chariot" args={days("chariot")} />
<Story name="Justice" args={days("justice")} />
<Story name="Hermit" args={days("hermit")} />
<Story name="Fortune" args={days("fortune")} />
<Story name="Strength" args={days("strength")} />
<Story name="Hanged Man" args={days("hanged man")} />
<Story name="Death" args={days("death")} />
<Story name="Temperance" args={days("temperance")} />
<Story name="Devil" args={days("devil")} />
<Story name="Tower" args={days("tower")} />
<Story name="Star" args={days("star")} />
<Story name="Moon" args={days("moon")} />
<Story name="Sun" args={days("sun")} />
<Story name="Judgement" args={days("judgement")} />
<Story name="Aeon" args={days("aeon")} />
