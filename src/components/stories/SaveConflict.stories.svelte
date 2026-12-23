<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import SaveConflict from "../SaveConflict.svelte";

    const { Story } = defineMeta({
        title: "Save conflict",
        component: SaveConflict,
        render: inMain,
    });

    const lastNight = new Date(2026, 11, 22, 23, 40).toISOString();
    const thisMorning = new Date(2026, 11, 23, 8, 5).toISOString();

    const load = () => {};

    const conflict = {
        deviceSave: { savedAt: lastNight },
        accountSave: { savedAt: thisMorning },
    };

    const untimed = { ...conflict, deviceSave: {} };
</script>

{#snippet inMain(args)}
    <main>
        <SaveConflict {...args} />
    </main>
{/snippet}

<Story name="Two saves" args={{ conflict, load }} />
<Story name="A save with no time" args={{ conflict: untimed, load }} />
