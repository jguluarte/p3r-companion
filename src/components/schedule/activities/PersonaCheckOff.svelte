<script>
    import { page } from "$app/state";

    import PersonaLink from "@components/personas/PersonaLink.svelte";

    let { activity } = $props();

    const persona = $derived(page.data.game.persona(activity.name));
</script>

<check-off data-arcana={persona.arcana.name}>
    <label>
        <input type="checkbox" bind:checked={persona.isRegistered} />

        <text>
            <PersonaLink {persona} />
            <level>Lv {persona.level}</level>
        </text>
    </label>
</check-off>
