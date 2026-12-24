<script>
    import { page } from "$app/state";

    import PersonaLink from "../PersonaLink.svelte";

    let { persona } = $props();

    const { normalFusion, compendium } = page.data.game;

    let isResult = $state(true);

    const flip = () => isResult = !isResult;

    const recipes = $derived(
        normalFusion.recipesFor(persona)
    );
</script>

<fusions>
    <title>Fuse</title>

    <button onclick={flip}>
        <direction aria-hidden={ !isResult }>
            <verb>Create</verb> {persona.name}
        </direction>

        <direction aria-hidden={isResult}>
            <verb>Using</verb> {persona.name}
        </direction>

        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
            <path d="
                M4.5 2.5v11M2 5l2.5-2.5L7 5
                M11.5 13.5v-11M9 11l2.5 2.5L14 11
            " />
        </svg>
    </button>

    <recipes>
        {#if isResult}
            {#each recipes as pair}
                <pair>
                    {#each pair as ingredient (ingredient.name)}
                        <ingredient
                            data-arcana={ingredient.arcana.name}
                            data-registered={compendium.has(ingredient)}
                        >
                            <name><PersonaLink persona={ingredient} /></name>
                            <level>Lvl <value>{ingredient.level}</value></level>
                        </ingredient>
                    {/each}
                </pair>
            {/each}
        {:else}
            <none>The app has no data yet for what {persona.name} fuses into.</none>
        {/if}
    </recipes>
</fusions>
