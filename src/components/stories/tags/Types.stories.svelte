<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { SCHEDULE_TYPE } from "@constants";

    const { Story } = defineMeta({ title: "Tags/Types" });

    const { MONEY } = SCHEDULE_TYPE;
</script>

<Story name="Money" asChild>
    <main>
        <month>
            <day>
                <entries>
                    <activity data-type={MONEY}>
                        <tags><type data-name={MONEY}>{MONEY}</type></tags>
                    </activity>
                </entries>
            </day>
        </month>
    </main>
</Story>
