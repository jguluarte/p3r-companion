<script module>
    class Filter {
        text = $state("");

        matchesAny(...personas) {
            const text = this.text.trim().toLowerCase();
            const isNamed = ({ name }) => name.toLowerCase().includes(text);

            return personas.some(isNamed);
        }
    }
</script>

<script>
    import { page } from "$app/state";

    import PersonaLink from "./PersonaLink.svelte";

    let { persona, id, hidden } = $props();

    const { game } = page.data;
    const { normalFusion, compendium } = game;

    // The fusion module lists the pairs that make a Persona, so what this
    // Persona makes is read off every Persona's list
    function usesOf(persona) {
        const partnerIn = (pair) => pair.find((other) => other !== persona);

        return game.personas.flatMap((result) => {
            const pairs = normalFusion.recipesFor(result)
                .filter((pair) => pair.includes(persona));

            return pairs.map((pair) => ({ partner: partnerIn(pair), result }));
        });
    }

    const recipes = $derived(normalFusion.recipesFor(persona));
    const uses = $derived(usesOf(persona));

    const recipesFilter = new Filter();
    const usesFilter = new Filter();

    const shownRecipes = $derived(
        recipes.filter((pair) => recipesFilter.matchesAny(...pair))
    );

    const shownUses = $derived(
        uses.filter((use) => usesFilter.matchesAny(use.partner, use.result))
    );

    const specialRecipe = $derived(
        persona.recipe.map((name) => game.persona(name))
    );

    let isUsingSelected = $state(false);

    const selectInto = () => isUsingSelected = false;
    const selectUsing = () => isUsingSelected = true;
</script>

{#snippet linkWithLevel(other)}
    <PersonaLink persona={other} />
    <level>Lvl {other.level}</level>
{/snippet}

{#snippet filterBy(filter)}
    <input
        type="search"
        placeholder="Filter by name"
        aria-label="Filter by Persona name"
        bind:value={filter.text}
    />
{/snippet}

<fusions {id} role="tabpanel" {hidden}>
    <tabs role="tablist" aria-label="Fuse">
        <button
            role="tab"
            aria-selected={!isUsingSelected}
            aria-controls="{id}-into"
            onclick={selectInto}
        >
            Fuse into {persona.name}
        </button>

        <button
            role="tab"
            aria-selected={isUsingSelected}
            aria-controls="{id}-using"
            onclick={selectUsing}
        >
            Fuse using {persona.name}
        </button>
    </tabs>

    {#if persona.isSpecialFusion}
        <special id="{id}-into" role="tabpanel" hidden={isUsingSelected}>
            <title>Fuse into {persona.name}</title>

            {#each specialRecipe as ingredient (ingredient.name)}
                <ingredient
                    data-arcana={ingredient.arcana.name}
                    data-registered={compendium.has(ingredient)}
                >
                    {@render linkWithLevel(ingredient)}
                </ingredient>
            {/each}
        </special>
    {:else}
        <recipes id="{id}-into" role="tabpanel" hidden={isUsingSelected}>
            <header>
                <title>Fuse into {persona.name}</title>
                {@render filterBy(recipesFilter)}
            </header>

            {#each shownRecipes as pair (pair)}
                <pair>
                    {#each pair as ingredient (ingredient.name)}
                        <ingredient
                            data-arcana={ingredient.arcana.name}
                            data-registered={compendium.has(ingredient)}
                        >
                            {@render linkWithLevel(ingredient)}
                        </ingredient>
                    {/each}
                </pair>
            {/each}

            {#if !shownRecipes.length}
                <none>None</none>
            {/if}
        </recipes>
    {/if}

    <uses id="{id}-using" role="tabpanel" hidden={!isUsingSelected}>
        <header>
            <title>Fuse using {persona.name}</title>
            {@render filterBy(usesFilter)}
        </header>

        {#each shownUses as { partner, result } (partner)}
            <fusion>
                <ingredient
                    data-arcana={partner.arcana.name}
                    data-registered={compendium.has(partner)}
                >
                    {@render linkWithLevel(partner)}
                </ingredient>

                <result
                    data-arcana={result.arcana.name}
                    data-registered={compendium.has(result)}
                >
                    {@render linkWithLevel(result)}
                </result>
            </fusion>
        {/each}

        {#if !shownUses.length}
            <none>None</none>
        {/if}
    </uses>
</fusions>
