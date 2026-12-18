<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import Settings from "../Settings.svelte";

    const { Story } = defineMeta({
        title: "Settings",
        component: Settings,
        render: inHeader,
    });
</script>

{#snippet inHeader()}
    <app-header>
        <group>
            <Settings />
        </group>
    </app-header>
{/snippet}

<Story name="Closed" />
