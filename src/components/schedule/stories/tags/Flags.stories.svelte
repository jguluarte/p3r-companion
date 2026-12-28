<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { FLAG } from "@constants";
    import { defaultView } from "@viewport";
    import { Day } from "@js/schedule/timeline.js";

    import DayEntry from "@components/schedule/Day.svelte";

    const { Story } = defineMeta({
        title: "schedule/tags/flags",
        render: inDay,
        ...defaultView(),
    });

    const date = new Date("2009-04-21");

    const entryFlagged = (flag) => ({
        id: `4-21_${flag}`,
        flags: [flag],
        text: "An activity",
    });
</script>

{#snippet inDay(args)}
    {const evening = $derived(args.flags.map(entryFlagged))}

    <main>
        <month>
            <DayEntry day={Day.fromYAML({ date, evening })} />
        </month>
    </main>
{/snippet}

<Story name="All" args={{ flags: Object.values(FLAG) }} />
<Story name="Hangout" args={{ flags: [FLAG.hangout] }} />
<Story name="Optional" args={{ flags: [FLAG.optional] }} />
<Story name="Missable" args={{ flags: [FLAG.missable] }} />
<Story name="Money" args={{ flags: [FLAG.money] }} />
<Story name="Warning" args={{ flags: [FLAG.warning] }} />
<Story name="Deadline" args={{ flags: [FLAG.deadline] }} />
