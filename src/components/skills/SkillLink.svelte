<script>
    import { resolve } from "$app/paths";

    let { skill } = $props();
</script>

<a href={resolve("/skills/[name]", { name: skill.slug })}>{skill.name}</a>
