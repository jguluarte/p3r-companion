<script>
    import { resolve } from "$app/paths";

    let { skill } = $props();

    const href = $derived(
        resolve("/skills/[name]", { name: skill.name })
    );
</script>

<a {href}>{skill.name}</a>
