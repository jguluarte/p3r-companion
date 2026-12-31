<script>
    import * as model from "../persona-search.svelte.js";

    import Arcana from "./Arcana.svelte";
    import Learns from "./Learns.svelte";
    import Affinity from "./Affinity.svelte";

    let { rule } = $props();

    const views = new Map([
        [model.ArcanaRule, Arcana],
        [model.LearnsRule, Learns],
        [model.AffinityRule, Affinity],
    ]);

    const View = $derived(views.get(rule.constructor));
</script>

<View {rule} />
