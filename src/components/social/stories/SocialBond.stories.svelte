<script module>
    import { defineMeta } from "@storybook/addon-svelte-csf";

    import { defaultView } from "@viewport";
    import * as arcana from "@js/arcana/test/fixtures.js";
    import * as persona from "@js/persona/test/fixtures.js";

    import SocialBond from "../SocialBond.svelte";

    const { Story } = defineMeta({
        title: "Social/SocialBond",
        component: SocialBond,
        render: inList,
        args: {
            arcana: arcana.fool,
            rank: 2,
            grantedPersona: persona.blackFrost,
        },
        ...defaultView(),
    });

    function showReward({ canvas }) {
        canvas.getByRole("button", { name: "Show rank 10 reward" }).click();
    }
</script>

{#snippet inList(args)}
    <main>
        <social-bond-list>
            <SocialBond {...args} />
        </social-bond-list>
    </main>
{/snippet}

<Story name="Reward hidden" />

<Story name="Reward shown" play={showReward} />

<Story
    name="Reward with an item"
    args={{ arcana: arcana.magician, grantedPersona: persona.jackFrost }}
    play={showReward}
/>
