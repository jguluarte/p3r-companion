<script>
    import { page } from "$app/state";

    import Settings from "@components/Settings.svelte";
    import GameState from "@components/GameState.svelte";

    let { game, showActiveSchedule, height = $bindable() } = $props();

    const tabs = [
        { route: "/", name: "Schedule" },
        { route: "/social", name: "Social", disabled: true },
        { route: "/personas", name: "Personas" },
        { route: "/fuse", name: "Fuse", disabled: true },
    ];

    const topRoute = $derived(`/${ page.route.id?.split("/")[1] }`);

    const getCurrent = (tab) => {
        return tab.route === topRoute ? "page" : undefined;
    };
</script>

<h1>Persona 3 Reload companion</h1>

<app-header bind:offsetHeight={height}>
    <group>
        <Settings />
        <GameState {game} onclick={showActiveSchedule} />
    </group>

    <nav aria-label="Sections">
        {#each tabs as tab (tab.route)}
            {#if tab.disabled}
                <tab role="link" aria-disabled="true">{tab.name}</tab>
            {:else}
                <tab>
                    <a href="#{tab.route}" aria-current={getCurrent(tab)}>
                        {tab.name}
                    </a>
                </tab>
            {/if}
        {/each}
    </nav>
</app-header>
