<script>
    import { page } from "$app/state";

    import Settings from "@components/Settings.svelte";
    import GameState from "@components/GameState.svelte";

    let { date, timeOfDay, showActiveSchedule } = $props();

    const tabs = [
        { route: "/", name: "Schedule" },
        { route: "/social", name: "Social", disabled: true },
        { route: "/personas", name: "Personas" },
        { route: "/fuse", name: "Fuse", disabled: true },
    ];

    const getAriaCurrent = (tab) => (tab.route === page.route.id ? "page" : undefined);
</script>

<h1>Persona 3 Reload companion</h1>

<header>
    <group>
        <Settings />
        <GameState {date} {timeOfDay} onclick={showActiveSchedule} />
    </group>

    <nav aria-label="Sections">
        {#each tabs as tab (tab.route)}
            {#if tab.disabled}
                <span class="tab" role="link" aria-disabled="true"
                    >{tab.name}</span
                >
            {:else}
                <a
                    class="tab"
                    href="#{tab.route}"
                    aria-current={getAriaCurrent(tab)}
                    >{tab.name}</a
                >
            {/if}
        {/each}
    </nav>
</header>
