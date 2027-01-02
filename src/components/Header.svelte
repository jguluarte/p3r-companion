<script>
    import { page } from "$app/state";

    import { MIN_LEVEL, MAX_LEVEL } from "@constants";
    import Stepper from "@components/Stepper.svelte";
    import Settings from "@components/Settings.svelte";
    import GameState from "@components/GameState.svelte";

    let {
        game,
        showActiveSchedule,
        isBehindPrompt,
        height = $bindable(),
    } = $props();

    const tabs = [
        { route: "/", name: "Schedule" },
        { route: "/social", name: "Social" },
        { route: "/personas", name: "Personas" },
        { route: "/skills", name: "Skills" },
    ];

    const topRoute = $derived(
        page.route.id?.split("/", 2).join("/")
    );

    const getCurrent = (tab) => tab.route === topRoute ? "page" : undefined;
</script>

<app-header inert={isBehindPrompt || null} bind:offsetHeight={height}>
    <group>
        <Settings {game} />
        <GameState {game} onclick={showActiveSchedule} />
        <Stepper
            label="your level"
            min={MIN_LEVEL}
            max={MAX_LEVEL}
            bind:value={game.player.level}
        />
    </group>

    <extra-title></extra-title>

    <nav aria-label="Sections">
        {#each tabs as tab (tab.route)}
            <tab>
                <a href="#{tab.route}" aria-current={getCurrent(tab)}>
                    {tab.name}
                </a>
            </tab>
        {/each}
    </nav>
</app-header>
