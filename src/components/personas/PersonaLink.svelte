<script>
    import { resolve } from "$app/paths";

    let { name } = $props();

    const href = $derived(resolve("/personas/[name]", { name }));
</script>

<a {href}>{name}</a>
