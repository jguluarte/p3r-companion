<script>
    import { getContext } from "svelte";

    import { ExtraTitle } from "@components/extra-title.svelte.js";

    let { name } = $props();

    const extraTitle = getContext(ExtraTitle.key);

    extraTitle.repeat(() => name);
</script>

<name {@attach extraTitle.whenOutOfView}>{name}</name>
