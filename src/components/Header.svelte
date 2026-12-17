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

    const getCurrent = (tab) => {
        return tab.route === page.route.id ? "page" : undefined;
    };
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
                    aria-current={getCurrent(tab)}
                    >{tab.name}</a
                >
            {/if}
        {/each}
    </nav>
</header>

<style>
    h1 {
        margin: 0;
        padding: 20px max(16px, env(safe-area-inset-right), (100% - 1400px) / 2)
            8px max(16px, env(safe-area-inset-left), (100% - 1400px) / 2);
        background: var(--surface);
        font-size: 34px;
        line-height: 1.05;
    }

    header {
        position: sticky;
        top: 0;
        z-index: 5;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0 12px;
        padding: 4px max(16px, env(safe-area-inset-right), (100% - 1400px) / 2)
            0 max(16px, env(safe-area-inset-left), (100% - 1400px) / 2);
        background: var(--surface);
        border-bottom: 1px solid var(--line);
    }

    group {
        display: flex;
        flex: 2 1 280px;
        align-items: center;
        gap: 8px;
    }

    nav {
        display: flex;
        gap: 2px;
        flex: 1 1 400px;
    }

    .tab {
        flex: 1;
        display: grid;
        place-items: center;
        min-height: 44px;

        font: 700 12px var(--mono-font);
        letter-spacing: 0.08em;
        text-transform: uppercase;
        text-decoration: none;
        color: var(--dim);

        border-bottom: 3px solid transparent;
    }

    .tab[aria-current="page"] {
        color: var(--ink);
        border-bottom-color: var(--accent);
    }

    .tab[aria-disabled="true"] {
        opacity: 0.4;
        cursor: default;
    }

    @media (max-width: 723px) {
        header {
            row-gap: 6px;
        }

        nav {
            border-top: 1px solid var(--line);
        }
    }
</style>
