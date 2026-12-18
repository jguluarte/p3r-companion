<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    const { Story } = defineMeta({ title: "Tags/Story" });
</script>

<Story name="Story" asChild>
    <main>
        <month>
            <day>
                <entries>
                    <activity class="forced">
                        <tags><story>Story</story></tags>
                    </activity>
                </entries>
            </day>
        </month>
    </main>
</Story>
