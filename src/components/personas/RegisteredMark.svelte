<script>
    import { page } from "$app/state";

    let { persona } = $props();

    const { compendium } = page.data.game;

    const isRegistered = $derived(compendium.has(persona));
    const label = $derived(isRegistered ? "Registered" : "Not registered");
</script>

<registered-mark
    data-registered={isRegistered}
    aria-label={label}
    title={label}
    role="img"
></registered-mark>
