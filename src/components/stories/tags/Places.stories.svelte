<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import jsyaml from "js-yaml";
    import scheduleYaml from "@data/schedule.yaml?raw";

    import { Timeline } from "@js/schedule/timeline.js";
    import { LOCATION } from "@constants";

    const { Story } = defineMeta({ title: "Tags/Places", render: inDay });

    const schedules = Timeline.fromYAML(jsyaml.load(scheduleYaml)).schedules;
    const places = new Set(schedules.flatMap(({ location }) => location));
</script>

{#snippet inDay(args)}
    <main>
        <month>
            <day>
                <entries>
                    {#each args.places as place (place)}
                        <activity>
                            <tags>
                                <location data-name={place}>{place}</location>
                            </tags>
                        </activity>
                    {/each}
                </entries>
            </day>
        </month>
    </main>
{/snippet}

<Story name="All" args={{ places: [...places] }} />
<Story name="Dorm" args={{ places: [LOCATION.DORM] }} />
<Story name="School" args={{ places: [LOCATION.SCHOOL] }} />
<Story name="Tartarus" args={{ places: [LOCATION.TARTARUS] }} />
