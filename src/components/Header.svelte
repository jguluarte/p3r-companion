<script>
    import { page } from "$app/state";

    import TabMenu from "@components/TabMenu.svelte";
    import Settings from "@components/Settings.svelte";
    import GameState from "@components/GameState.svelte";
    import PlayerLevel from "@components/PlayerLevel.svelte";
    import { findMenuTabs } from "@components/tab-menu.js";

    let {
        game,
        showActiveSchedule,
        isBehindPrompt,
        height = $bindable(),
    } = $props();

    const tabs = $state([
        { route: "/", name: "Schedule" },
        { route: "/personas", name: "Personas" },
        { route: "/party", name: "Party" },
        { route: "/social", name: "Social" },
        { route: "/skills", name: "Skills" },
    ]);

    let navWidth = $state();
    let hamburgerWidth = $state();

    const topRoute = $derived(
        page.route.id?.split("/", 2).join("/")
    );

    const currentTab = $derived(tabs.find(({ route }) => route === topRoute));
    const getCurrent = (tab) => tab === currentTab ? "page" : undefined;

    const menuTabs = $derived(
        findMenuTabs({ tabs, currentTab, navWidth, hamburgerWidth })
    );
</script>

<app-header inert={isBehindPrompt || null} bind:offsetHeight={height}>
    <group>
        <Settings {game} />
        <GameState {game} onclick={showActiveSchedule} />
        <PlayerLevel player={game.player} />
    </group>

    <nav aria-label="Sections" bind:offsetWidth={navWidth}>
        <extra-title></extra-title>

        {#each tabs as tab (tab.route)}
            <tab hidden={menuTabs.includes(tab)} bind:offsetWidth={tab.width}>
                <a href="#{tab.route}" aria-current={getCurrent(tab)}>
                    {tab.name}
                </a>
            </tab>
        {/each}

        <TabMenu tabs={menuTabs} bind:hamburgerWidth />
    </nav>
</app-header>
