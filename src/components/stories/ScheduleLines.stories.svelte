<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import jsyaml from "js-yaml";
    import arcanaYaml from "@data/arcana.yaml?raw";

    import { Arcana } from "@js/arcana/arcana.js";
    import { Activity, SocialLinkEvent } from "@js/schedule/schedule.js";
    import * as fixture from "@js/schedule/test/fixtures.js";

    import ActivityEntry from "../schedule/Activity.svelte";
    import SocialLinkEventEntry from "../schedule/SocialLinkEvent.svelte";

    const { Story } = defineMeta({ title: "Schedule lines" });

    const arcanas = jsyaml.load(arcanaYaml).map(Arcana.fromYAML);

    const activities = [
        fixture.buyTakoyaki,
        fixture.storyBattle,
        fixture.stayAwake,
        fixture.sellMaterials,
        fixture.buyWeapons,
    ].map(Activity.fromYAML);

    const takoyaki = Activity.fromYAML(fixture.buyTakoyaki);
    const wildDuckBurger = Activity.fromYAML(fixture.wildDuckBurger);
    const joinTrackTeam = SocialLinkEvent.fromYAML(fixture.joinTrackTeam);

    const checkOff = (entries) => entries.querySelector("input").checked = true;
</script>

<Story name="Edges" asChild>
    <main>
        <month>
            <day>
                <entries>
                    {#each activities as activity (activity)}
                        <ActivityEntry {activity} />
                    {/each}

                    {#each arcanas as arcana (arcana)}
                        <social-link-event data-arcana={arcana.name}>
                            <tags><arcana>{arcana.name}</arcana></tags>
                        </social-link-event>
                    {/each}
                </entries>
            </day>
        </month>
    </main>
</Story>

<Story name="Checked off" asChild>
    <main>
        <month>
            <day>
                <entries>
                    <ActivityEntry activity={takoyaki} />
                </entries>

                <entries {@attach checkOff}>
                    <ActivityEntry activity={takoyaki} />
                </entries>
            </day>
        </month>
    </main>
</Story>

<Story name="Rank up" asChild>
    <main>
        <month>
            <day>
                <entries>
                    <ActivityEntry activity={wildDuckBurger} />
                    <SocialLinkEventEntry event={joinTrackTeam} />
                </entries>
            </day>
        </month>
    </main>
</Story>
