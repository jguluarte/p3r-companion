<script>
    import { resolve } from "$app/paths";

    let { persona } = $props();

    const href = $derived(
        resolve("/personas/[name]", { name: persona.name })
    );
</script>

<a {href}>{persona.name}</a>
