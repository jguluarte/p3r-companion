<script>
    import Settings from "@components/Settings.svelte";
    import GameState from "@components/GameState.svelte";

    let { current, date, timeOfDay, goToNow } = $props();

    const tabs = [
        { id: "schedule", name: "Schedule" },
        { id: "social", name: "Social", disabled: true },
        { id: "personas", name: "Personas" },
        { id: "fuse", name: "Fuse", disabled: true },
    ];
</script>

<header>
    <title-content>
        <h1>Persona 3 Reload companion</h1>
    </title-content>
</header>

<tab-bar>
    <bar-content>
        <bar-controls>
            <Settings />
            <GameState {date} {timeOfDay} onclick={goToNow} />
        </bar-controls>

        <nav aria-label="Sections">
            {#each tabs as tab (tab.id)}
                {#if tab.disabled}
                    <span class="tab" role="link" aria-disabled="true"
                        >{tab.name}</span
                    >
                {:else}
                    <a
                        class="tab"
                        href="#{tab.id}"
                        aria-current={tab.id === current ? "page" : undefined}
                        >{tab.name}</a
                    >
                {/if}
            {/each}
        </nav>
    </bar-content>
</tab-bar>

<style>
    header {
        background: var(--surface);
    }

    title-content {
        display: block;
        max-width: 1400px;
        margin: auto;
        padding: 20px 16px 8px;
    }

    h1 {
        display: inline;
        font-size: 34px;
        line-height: 1.05;
    }

    tab-bar {
        display: block;
        position: sticky;
        top: 0;
        z-index: 5;
        background: var(--surface);
        border-bottom: 1px solid var(--line);
    }

    bar-content {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0 12px;
        max-width: 1400px;
        margin: auto;
        padding: 4px max(16px, env(safe-area-inset-right)) 0
            max(16px, env(safe-area-inset-left));
    }

    bar-controls {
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
        bar-content {
            row-gap: 6px;
        }

        nav {
            border-top: 1px solid var(--line);
        }
    }
</style>
