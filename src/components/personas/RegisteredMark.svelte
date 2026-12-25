<script>
    import { page } from "$app/state";

    let { persona } = $props();

    const { compendium } = page.data.game;

    const registered = $derived(compendium.has(persona));
    const label = $derived(registered ? "Registered" : "Not registered");
</script>

<!-- a small card with a diamond cut out, lit once the Persona is in the
Compendium and unlit before -->
<registered-mark
    data-registered={registered}
    aria-label={label}
    title={label}
    role="img"
>
    <svg viewBox="0 0 10 14" aria-hidden="true">
        <path
            fill-rule="evenodd"
            d="M2 0h6a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V2a2 2 0
                0 1 2-2ZM5 5 7 7 5 9 3 7Z"
        />
    </svg>
</registered-mark>
