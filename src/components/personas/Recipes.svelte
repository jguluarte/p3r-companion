<script>
    import { FUSION } from "@constants";

    import NormalRecipes from "./NormalRecipes.svelte";
    import SpecialRecipe from "./SpecialRecipe.svelte";

    let { persona } = $props();

    const _map = new Map([
        [FUSION.normal,  NormalRecipes],
        [FUSION.special, SpecialRecipe],
    ]);

    const View = $derived(
        _map.get(persona.fusionType)
    );
</script>

<recipes>
    <title>Recipes</title>

    <View {persona} />
</recipes>
