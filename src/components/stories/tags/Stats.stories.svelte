<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { SCHEDULE_TYPE, SOCIAL_STAT } from "@constants";

    const { Story } = defineMeta({ title: "Tags/Stats", render: inDay });
</script>

{#snippet inDay(args)}
    <main>
        <month>
            <day>
                <entries>
                    {#each args.stats as stat (stat)}
                        <activity data-type={SCHEDULE_TYPE.STAT}>
                            <tags><stat>{stat}</stat></tags>
                        </activity>
                    {/each}
                </entries>
            </day>
        </month>
    </main>
{/snippet}

<Story name="All" args={{ stats: Object.values(SOCIAL_STAT) }} />
<Story name="Charm" args={{ stats: [SOCIAL_STAT.CHARM] }} />
<Story name="Courage" args={{ stats: [SOCIAL_STAT.COURAGE] }} />
<Story name="Academics" args={{ stats: [SOCIAL_STAT.ACADEMICS] }} />
