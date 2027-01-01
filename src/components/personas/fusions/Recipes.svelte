<script>
    import { FUSION } from "@constants";

    import * as view from "./index.js";

    let   { persona, recipes, ...panel } = $props();

    const _map = new Map([
        [FUSION.normal,  view.Normal],
        [FUSION.special, view.Special],
    ]);

    const View = $derived(
        _map.get(persona.fusionType)
    );
</script>

<View {recipes} {...panel} />
