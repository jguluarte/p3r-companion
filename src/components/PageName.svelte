<script>
    import { getContext } from "svelte";

    import { NameInHeader } from "@components/name-in-header.svelte.js";

    let { name } = $props();

    const nameInHeader = getContext(NameInHeader.key);
</script>

<name {@attach nameInHeader.whenOutOfView(name)}>{name}</name>
