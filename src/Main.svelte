<script>
    import { Address } from "@js/url-state.svelte.js";

    import Header from "@components/Header.svelte";
    import Schedule from "@components/Schedule.svelte";
    import Personas from "@components/Personas.svelte";

    const views = { schedule: Schedule, personas: Personas };

    const address = new Address();
    const current = $derived(
        Object.hasOwn(views, address.hash) ? address.hash : "schedule",
    );
    const View = $derived(views[current]);

    function goToNow() {
        if (current !== "schedule") address.replace("schedule");
    }
</script>

<Header {current} date="4/18" timeOfDay="Evening" {goToNow} />

<main>
    <View />
</main>

<style>
    main {
        max-width: 1400px;
        margin: auto;
        padding: 0 max(12px, env(safe-area-inset-right)) 0
            max(12px, env(safe-area-inset-left));
    }
</style>
