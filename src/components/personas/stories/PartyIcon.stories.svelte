<script module>
    import "@css/party-icon-ideas.scss";

    import { defineMeta } from "@storybook/sveltekit";

    import { page } from "$app/state";

    import { defaultView } from "@viewport";

    const ideas = ["diamond", "ball", "mask", "pocket", "pennant", "ribbon"];

    const { Story } = defineMeta({
        title: "personas/detail/partyIcon",
        render: renderIdeas,
        args: { name: "Jack Frost" },
        ...defaultView(),
    });
</script>

{#snippet notInParty()}
    <party-icon></party-icon>
{/snippet}

{#snippet inParty()}
    <party-icon class="in-party"></party-icon>
{/snippet}

{#snippet profile(persona, partyIcon)}
    <profile>
        <level>Level <value>{persona.level}</value></level>

        <controls>
            <gear></gear>
            {@render partyIcon()}
        </controls>
    </profile>
{/snippet}

{#snippet renderIdeas(args)}
    {const persona = $derived(page.data.personas.get(args.name))}

    <party-icon-ideas data-arcana={persona.arcana}>
        {#each ideas as icon (icon)}
            <idea data-icon={icon}>
                <name>{icon}</name>

                <at-page-size>
                    {@render notInParty()}
                    {@render inParty()}
                </at-page-size>

                <enlarged>
                    {@render notInParty()}
                    {@render inParty()}
                </enlarged>

                <in-header>
                    {@render profile(persona, notInParty)}
                    {@render profile(persona, inParty)}
                </in-header>
            </idea>
        {/each}
    </party-icon-ideas>
{/snippet}

<Story name="Six ideas, each out of the party and in it" />
