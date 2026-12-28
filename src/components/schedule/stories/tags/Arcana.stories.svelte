<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";
    import { ARCANA, ACTIVITY_TYPES } from "@constants";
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
<Story name="Fool" args={days(ARCANA.fool)} />
<Story name="Magician" args={days(ARCANA.magician)} />
<Story name="Priestess" args={days(ARCANA.priestess)} />
<Story name="Empress" args={days(ARCANA.empress)} />
<Story name="Emperor" args={days(ARCANA.emperor)} />
<Story name="Hierophant" args={days(ARCANA.hierophant)} />
<Story name="Lovers" args={days(ARCANA.lovers)} />
<Story name="Chariot" args={days(ARCANA.chariot)} />
<Story name="Justice" args={days(ARCANA.justice)} />
<Story name="Hermit" args={days(ARCANA.hermit)} />
<Story name="Fortune" args={days(ARCANA.fortune)} />
<Story name="Strength" args={days(ARCANA.strength)} />
<Story name="Hanged Man" args={days(ARCANA["hanged man"])} />
<Story name="Death" args={days(ARCANA.death)} />
<Story name="Temperance" args={days(ARCANA.temperance)} />
<Story name="Devil" args={days(ARCANA.devil)} />
<Story name="Tower" args={days(ARCANA.tower)} />
<Story name="Star" args={days(ARCANA.star)} />
<Story name="Moon" args={days(ARCANA.moon)} />
<Story name="Sun" args={days(ARCANA.sun)} />
<Story name="Judgement" args={days(ARCANA.judgement)} />
<Story name="Aeon" args={days(ARCANA.aeon)} />
