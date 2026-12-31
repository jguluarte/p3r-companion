<script>
    import Ingredient from "./Ingredient.svelte";

    let { ingredients } = $props();

    const [first, second] = $derived(ingredients);
</script>

<pair>
    <Ingredient persona={first} />
    <operator></operator>
    <Ingredient persona={second} />
</pair>
