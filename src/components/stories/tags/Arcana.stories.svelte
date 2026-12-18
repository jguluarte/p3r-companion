<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import jsyaml from "js-yaml";
    import arcanaYaml from "@data/arcana.yaml?raw";

    import { Arcana } from "@js/arcana/arcana.js";

    const { Story } = defineMeta({
        title: "Tags/Arcana",
        render: inScheduleAndList,
    });

    const arcanas = jsyaml.load(arcanaYaml).map(Arcana.fromYAML);
    const names = arcanas.map(({ name }) => name);
</script>

{#snippet inScheduleAndList(args)}
    <main>
        <month>
            <day>
                <entries>
                    {#each args.arcanas as arcana (arcana)}
                        <social-link-event data-arcana={arcana}>
                            <tags><arcana>{arcana}</arcana></tags>
                        </social-link-event>
                    {/each}
                </entries>
            </day>
        </month>

        <persona-list>
            {#each args.arcanas as arcana (arcana)}
                <persona data-arcana={arcana}>
                    <arcana>{arcana}</arcana>
                </persona>
            {/each}
        </persona-list>
    </main>
{/snippet}

<Story name="All" args={{ arcanas: names }} />
<Story name="Fool" args={{ arcanas: ["Fool"] }} />
<Story name="Magician" args={{ arcanas: ["Magician"] }} />
<Story name="Priestess" args={{ arcanas: ["Priestess"] }} />
<Story name="Empress" args={{ arcanas: ["Empress"] }} />
<Story name="Emperor" args={{ arcanas: ["Emperor"] }} />
<Story name="Hierophant" args={{ arcanas: ["Hierophant"] }} />
<Story name="Lovers" args={{ arcanas: ["Lovers"] }} />
<Story name="Chariot" args={{ arcanas: ["Chariot"] }} />
<Story name="Justice" args={{ arcanas: ["Justice"] }} />
<Story name="Hermit" args={{ arcanas: ["Hermit"] }} />
<Story name="Fortune" args={{ arcanas: ["Fortune"] }} />
<Story name="Strength" args={{ arcanas: ["Strength"] }} />
<Story name="Hanged Man" args={{ arcanas: ["Hanged Man"] }} />
<Story name="Death" args={{ arcanas: ["Death"] }} />
<Story name="Temperance" args={{ arcanas: ["Temperance"] }} />
<Story name="Devil" args={{ arcanas: ["Devil"] }} />
<Story name="Tower" args={{ arcanas: ["Tower"] }} />
<Story name="Star" args={{ arcanas: ["Star"] }} />
<Story name="Moon" args={{ arcanas: ["Moon"] }} />
<Story name="Sun" args={{ arcanas: ["Sun"] }} />
<Story name="Judgement" args={{ arcanas: ["Judgement"] }} />
<Story name="Aeon" args={{ arcanas: ["Aeon"] }} />
