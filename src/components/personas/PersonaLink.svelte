<script>
    import { resolve } from "$app/paths";

    let { persona } = $props();
</script>

<a href={resolve("/personas/[name]", { name: persona.slug })}>{persona.name}</a>
