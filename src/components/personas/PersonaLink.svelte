<script>
    import { resolve } from "$app/paths";

    import { slugify } from "@js/slug.js";

    let { persona } = $props();

    const slug = $derived(slugify(persona.name));
</script>

<a href={resolve("/personas/[name]", { name: slug })}>{persona.name}</a>
