<script>
    import { resolve } from "$app/paths";

    let { persona } = $props();
</script>

<a href={resolve("/personas/[name]", { name: persona.name })}>{persona.name}</a>
