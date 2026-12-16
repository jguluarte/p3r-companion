<script>
    import TabRow from "@components/TabRow.svelte";
    import Settings from "@components/Settings.svelte";
    import WhereNow from "@components/WhereNow.svelte";
    import Progress from "@components/Progress.svelte";

    let { tabs, current, date, timeOfDay, percentDone, goToNow } = $props();
</script>

<header>
    <h1>Persona 3 Reload companion</h1>
</header>

<div class="bar">
    <div class="content">
        <div class="controls">
            <Settings />
            <WhereNow {date} {timeOfDay} onclick={goToNow} />
        </div>

        <div class="tabs">
            <TabRow {tabs} {current} />
        </div>
    </div>

    <Progress {percentDone} />
</div>

<style>
    header {
        max-width: 1400px;
        margin: auto;
        padding: 20px 16px 8px;
    }

    h1 {
        display: inline;
        font-size: 34px;
        line-height: 1.05;
    }

    .bar {
        position: sticky;
        top: 0;
        z-index: 5;
        background: var(--background);
        border-bottom: 1px solid var(--line);
    }

    .content {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0 12px;
        max-width: 1400px;
        margin: auto;
        padding: 4px max(16px, env(safe-area-inset-right)) 0
            max(16px, env(safe-area-inset-left));
    }

    .controls {
        display: flex;
        flex: 2 1 280px;
        align-items: center;
        gap: 8px;
    }

    .tabs {
        flex: 1 1 400px;
    }

    @media (max-width: 723px) {
        .content {
            row-gap: 6px;
        }

        .tabs {
            border-top: 1px solid var(--line);
        }
    }
</style>
