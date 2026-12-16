<script>
    import { onMount } from "svelte";

    let heading;

    onMount(() => heading.focus({ preventScroll: true }));
</script>

<section>
    <h2 bind:this={heading} tabindex="-1">Personas</h2>
</section>
