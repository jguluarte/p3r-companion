<script>
    import { page } from "$app/state";

    import PersonaLink from "@components/personas/PersonaLink.svelte";

    let { persona } = $props();

    const { compendium } = page.data.game;

    function onchange(event) {
        const { checked } = event.currentTarget;

        checked ? compendium.register(persona) : compendium.unregister(persona);
    }
</script>

<persona data-arcana={persona.arcana.name}>
    <label>
        <input type="checkbox" checked={compendium.has(persona)} {onchange} />

        <text>
            <PersonaLink {persona} />
            <level>Lv {persona.level}</level>
        </text>
    </label>
</persona>
