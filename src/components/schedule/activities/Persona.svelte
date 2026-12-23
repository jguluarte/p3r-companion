<script>
    import { page } from "$app/state";

    import GenericActivity from "./Generic.svelte";
    import PersonaLink from "@components/personas/PersonaLink.svelte";

    let { activity } = $props();

    function headerToHave(count) {
        if (count === 1) return "Have 1 Persona (cards or fusion)";

        return `Have these ${count} Personas (cards or fusion)`;
    }

    function headerToFuse(count) {
        if (count === 1) return "Fuse 1 Persona";

        return `Fuse ${count} Personas`;
    }
</script>

{#snippet checklist(names, headerFor)}
    {#if names?.length}
        <checklist>
            <header>{headerFor(names.length)}</header>

            {#each names as name}
                {@const persona = page.data.game.persona(name)}

                <check-off data-arcana={persona.arcana.name}>
                    <label>
                        <input
                            type="checkbox"
                            bind:checked={persona.isRegistered}
                        />

                        <text>
                            <PersonaLink {persona} />
                            <level>Lv {persona.level}</level>
                        </text>
                    </label>
                </check-off>
            {/each}
        </checklist>
    {/if}
{/snippet}

<GenericActivity {activity}>
    {@render checklist(activity.personas, headerToHave)}
    {@render checklist(activity.fusions, headerToFuse)}
</GenericActivity>
