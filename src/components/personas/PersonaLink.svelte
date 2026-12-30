<script>
    import { resolve } from "$app/paths";

    let { persona } = $props();

    let link;

    export const focus = (options) => link.focus(options);
</script>

<a
    bind:this={link}
    href={resolve("/personas/[name]", { name: persona.name })}
>{persona.name}</a>
