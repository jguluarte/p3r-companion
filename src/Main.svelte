<script>
    import { Address } from "@js/address.svelte.js";
    import { Tab, DisabledTab, Tabs } from "@js/tabs.js";

    import Header from "@components/Header.svelte";
    import Personas from "@components/Personas.svelte";

    const schedule = new Tab("schedule", "Schedule");
    const personas = new Tab("personas", "Personas");

    const tabs = new Tabs([
        schedule,
        new DisabledTab("social", "Social"),
        personas,
        new DisabledTab("fuse", "Fuse"),
    ]);

    const address = new Address();
    const current = $derived(tabs.at(address.hash));

    function goToNow() {
        if (current !== schedule) address.replace(schedule.id);
    }
</script>

<svelte:head>
    <title>{current.name} · P3 Reload companion</title>
</svelte:head>

<Header
    {tabs}
    {current}
    date="4/18"
    timeOfDay="Evening"
    percentDone={0.5}
    {goToNow}
/>

<main>
    {#if current === personas}
        <Personas />
    {/if}
</main>

<style>
    main {
        max-width: 1400px;
        margin: auto;
        padding: 0 max(12px, env(safe-area-inset-right)) 0
            max(12px, env(safe-area-inset-left));
    }
</style>
