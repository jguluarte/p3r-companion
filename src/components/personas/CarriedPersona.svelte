<script>
    import { page } from "$app/state";

    import EnterCopy from "./EnterCopy.svelte";
    import CompendiumCard from "./CompendiumCard.svelte";
    import { carried, registered } from "./copy.svelte.js";

    let { copy } = $props();

    const { compendium } = page.data.game;

    const persona = $derived(copy.persona);
    const isRegistered = $derived(compendium.has(persona));
    const isAhead = $derived(
        !copy.isDefault && isRegistered && registered.isBehind(copy),
    );

    const tags = $derived.by(() => [
        copy.isDefault && "fresh",
        isAhead && "ahead of registered",
    ].filter(Boolean));

    let isOpen = $state(false);

    const toggle = () => (isOpen = !isOpen);
    const remove = () => carried.remove(persona);
</script>

<persona data-arcana={persona.arcana}>
    <CompendiumCard {persona} canRegister />
    <level>{copy.level}</level>
    <name>{persona.name}</name>

    <tags>
        {#each tags as tag (tag)}
            <tag>{tag}</tag>
        {/each}
    </tags>

    <button
        aria-label="Open {persona.name}"
        aria-expanded={isOpen}
        onclick={toggle}
    ></button>

    {#if isOpen}
        <EnterCopy {copy} />
        <button class="remove" onclick={remove}>No longer carried</button>
    {/if}
</persona>
