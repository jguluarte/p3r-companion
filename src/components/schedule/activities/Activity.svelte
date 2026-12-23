<script>
    import * as view from "./index.js"
    import * as model from "@js/schedule/activity.js";

    let { activity } = $props();

    const _map = new Map([
        [model.Stat,    view.Stat],
        [model.Social,  view.Stat],
        [model.Persona, view.Persona],
        [model.Answers, view.Steps],
        [model.Steps,   view.Steps],

        [model.PersonaCheckOff, view.PersonaCheckOff],
    ]);

    const View = $derived(
        _map.get(activity.constructor) ?? view.Generic )
</script>

<View {activity} />
