<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";
    import { ACTIVITY_TYPES } from "@constants";
    import { Timeline } from "@js/schedule/timeline.js";

    import Day from "../../schedule/Day.svelte";

    const { Story } = defineMeta({
        title: "Tags/Arcana",
        render: inDay,
        ...defaultView(),
    });

    const date = new Date("2009-04-21");
    const text = "A Social Link event";

    const entryOf = (arcana) => ({ type: ACTIVITY_TYPES.SOCIAL, arcana, text });
    const dayOf = (yaml) => Timeline.fromYAML([yaml]).days[0];
    const namesOf = (majorArcana) => [...majorArcana].map(({ name }) => name);
</script>

{#snippet inDay(args)}
    {@const evening = args.arcanas.map(entryOf)}

    <main>
        <month>
            <Day day={dayOf({ date, evening })} />
        </month>
    </main>
{/snippet}

<Story name="All" asChild>
    {@render inDay({ arcanas: namesOf(page.data.majorArcana) })}
</Story>
<Story name="Fool" args={{ arcanas: ["fool"] }} />
<Story name="Magician" args={{ arcanas: ["magician"] }} />
<Story name="Priestess" args={{ arcanas: ["priestess"] }} />
<Story name="Empress" args={{ arcanas: ["empress"] }} />
<Story name="Emperor" args={{ arcanas: ["emperor"] }} />
<Story name="Hierophant" args={{ arcanas: ["hierophant"] }} />
<Story name="Lovers" args={{ arcanas: ["lovers"] }} />
<Story name="Chariot" args={{ arcanas: ["chariot"] }} />
<Story name="Justice" args={{ arcanas: ["justice"] }} />
<Story name="Hermit" args={{ arcanas: ["hermit"] }} />
<Story name="Fortune" args={{ arcanas: ["fortune"] }} />
<Story name="Strength" args={{ arcanas: ["strength"] }} />
<Story name="Hanged Man" args={{ arcanas: ["hanged man"] }} />
<Story name="Death" args={{ arcanas: ["death"] }} />
<Story name="Temperance" args={{ arcanas: ["temperance"] }} />
<Story name="Devil" args={{ arcanas: ["devil"] }} />
<Story name="Tower" args={{ arcanas: ["tower"] }} />
<Story name="Star" args={{ arcanas: ["star"] }} />
<Story name="Moon" args={{ arcanas: ["moon"] }} />
<Story name="Sun" args={{ arcanas: ["sun"] }} />
<Story name="Judgement" args={{ arcanas: ["judgement"] }} />
<Story name="Aeon" args={{ arcanas: ["aeon"] }} />
