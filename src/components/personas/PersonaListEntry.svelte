<script>
    import { page } from "$app/state";

    import PersonaLink from "./PersonaLink.svelte";
    import CompendiumCard from "./CompendiumCard.svelte";
    import RegisterPersona from "./RegisterPersona.svelte";
    import ElementalAffinities from "./ElementalAffinities.svelte";

    let { persona } = $props();

    const { compendium } = page.data.game;
    const isRegistered = $derived(compendium.has(persona));

    let link;
    let registerButton = $state();
    let isRegistering = $state(false);

    const openPopup = () => (isRegistering = true);

    function closePopup() {
        isRegistering = false;

        const nextFocus = isRegistered ? link : registerButton;
        nextFocus.focus({ preventScroll: true });
    }

    function _tag(text) {
        return { class: text.toLowerCase(), text };
    }

    const tags = $derived.by(() => [
        persona.isDLC && _tag("DLC"),
    ].filter(Boolean));
</script>

<persona data-arcana={persona.arcana}>
    {#if isRegistered}
        <CompendiumCard {persona} />
    {:else}
        <button
            bind:this={registerButton}
            aria-label="Register {persona.name}"
            onclick={openPopup}
        >
            <CompendiumCard {persona} />
        </button>
    {/if}

    <name><PersonaLink bind:this={link} {persona} /></name>
    <arcana>{persona.arcana}</arcana>

    <tags>
        {#each tags as tag (tag.class)}
            <tag class={tag.class}>{tag.text}</tag>
        {/each}
    </tags>

    <ElementalAffinities {persona} />
</persona>

{#if isRegistering}
    <RegisterPersona {persona} onclose={closePopup} />
{/if}
