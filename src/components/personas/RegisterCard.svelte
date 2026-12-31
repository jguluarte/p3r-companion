<script>
    import { page } from "$app/state";

    import CompendiumCard from "./CompendiumCard.svelte";
    import RegisterPersona from "./RegisterPersona.svelte";

    let { persona } = $props();

    const { compendium } = page.data.game;
    const isRegistered = $derived(compendium.has(persona));

    let isRegistering = $state(false);

    const openPopup = () => (isRegistering = true);
    const closePopup = () => (isRegistering = false);
</script>

<CompendiumCard {persona} onclick={isRegistered ? undefined : openPopup} />

{#if isRegistering}
    <RegisterPersona {persona} onclose={closePopup} />
{/if}
