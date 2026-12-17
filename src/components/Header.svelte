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

    const getCurrent = (route) => {
        return route === page.route.id ? "page" : undefined;
    };
</script>

<h1>Persona 3 Reload companion</h1>

<header>
    <group>
        <Settings />
        <GameState {date} {timeOfDay} onclick={showActiveSchedule} />
    </group>

    <nav aria-label="Sections">
        {#each tabs as { route, name, disabled } (route)}
            {#if disabled}
                <tab role="link" aria-disabled="true">{name}</tab>
            {:else}
                <tab>
                    <a href="#{route}" aria-current={getCurrent(route)}>
                        {name}
                    </a>
                </tab>
            {/if}
        {/each}
    </nav>
</header>
