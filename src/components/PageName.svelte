<script>
    import { nameInHeader } from "@components/name-in-header.svelte.js";

    let { name } = $props();

    const whenOutOfView = $derived(nameInHeader.whenOutOfView(name));
</script>

<name>{name}<header-edge {@attach whenOutOfView}></header-edge></name>
