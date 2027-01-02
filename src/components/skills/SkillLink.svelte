<script>
    import { resolve } from "$app/paths";

    import { slugify } from "@js/slug.js";

    let { skill } = $props();

    const slug = $derived(slugify(skill.name));
</script>

<a href={resolve("/skills/[name]", { name: slug })}>{skill.name}</a>
