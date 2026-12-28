<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { FLAG } from "@constants";
    import { defaultView } from "@viewport";
    import { dayWith } from "@js/schedule/test/fixtures.js";

    import { onTheirDays } from "../Activity.stories.svelte";

    const { Story } = defineMeta({
        title: "schedule/tags/flags",
        render: onTheirDays,
        ...defaultView(),
    });

    const entryFlagged = (flag) => ({
        id: `4-21_${flag}`,
        flags: [flag],
        text: "An activity",
    });

    const days = (...flags) => ({
        days: [dayWith(...flags.map(entryFlagged))],
    });
</script>

<Story name="All" args={days(...Object.values(FLAG))} />
<Story name="Hangout" args={days(FLAG.hangout)} />
<Story name="Optional" args={days(FLAG.optional)} />
<Story name="Missable" args={days(FLAG.missable)} />
<Story name="Money" args={days(FLAG.money)} />
<Story name="Warning" args={days(FLAG.warning)} />
<Story name="Deadline" args={days(FLAG.deadline)} />
