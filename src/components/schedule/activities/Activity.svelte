<script>
    import * as view from "./index.js"
    import * as model from "@js/schedule/activity.js";

    let { activity } = $props();

    const _map = new Map([
        [model.Stat,       view.Stat],
        [model.Social,     view.Stat],
        [model.Branched,   view.Branched],
        [model.Compendium, view.Compendium],
        [model.Fusion,     view.Compendium],
    ]);

    const View = $derived(
        _map.get(activity.constructor) ?? view.Generic )
</script>

<View {activity} />
