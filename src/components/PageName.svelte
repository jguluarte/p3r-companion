<script>
    import { nameInHeader } from "@components/name-in-header.svelte.js";

    let { name } = $props();
</script>

<name {@attach nameInHeader.whenOutOfView(name)}>{name}</name>
