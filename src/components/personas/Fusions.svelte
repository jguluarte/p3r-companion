<script>
    import { page } from "$app/state";

    import PersonaLink from "./PersonaLink.svelte";

    let { persona } = $props();

    const { normalFusion, compendium } = page.data.game;

    const recipes = $derived(
        normalFusion.recipesFor(persona)
    );

    let isCreating = $state(true);

    const flip = () => isCreating = !isCreating;
</script>

<fusions class:using={!isCreating}>
    <header>
        <title>Fuse</title>

        <button aria-pressed={!isCreating} onclick={flip}>
            <creating>Create {persona.name}</creating>
            <using>Using {persona.name}</using>

            <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M4.5 2.5v11M2 5l2.5-2.5L7 5" />
                <path d="M11.5 13.5v-11M9 11l2.5 2.5L14 11" />
            </svg>
        </button>
    </header>

    <recipes>
        {#if isCreating}
            {#each recipes as pair}
                <pair>
                    {#each pair as ingredient (ingredient.name)}
                        <ingredient
                            data-arcana={ingredient.arcana.name}
                            data-registered={compendium.has(ingredient)}
                        >
                            <PersonaLink persona={ingredient} />
                            <level>Lvl {ingredient.level}</level>
                        </ingredient>
                    {/each}
                </pair>
            {/each}
        {:else}
            <note>The app holds no recipes using a Persona yet.</note>
        {/if}
    </recipes>
</fusions>
