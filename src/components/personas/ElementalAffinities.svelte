<script>
    import { RESISTIBLE_ELEMENT } from "@constants";

    import Element from "./Element.svelte";

    let { persona } = $props();
</script>

<elemental-affinities>
    {#each Object.values(RESISTIBLE_ELEMENT) as element (element)}
        <Element {element} affinity={persona.affinityTo(element)} />
    {/each}
</elemental-affinities>
