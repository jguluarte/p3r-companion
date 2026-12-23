<script>
    import { invalidateAll } from "$app/navigation";

    import { LOCALE } from "@constants";

    let { conflict } = $props();

    const dateAndTime = { dateStyle: "medium", timeStyle: "short" };

    const timeText = (save) => {
        return new Date(save.savedAt).toLocaleString(LOCALE, dateAndTime);
    };

    const load = async (save) => {
        await conflict.resolve(save);
        await invalidateAll();
    };
</script>

{#snippet savedAt(save)}
    {#if save.savedAt}
        <time datetime={save.savedAt}>{timeText(save)}</time>
    {:else}
        time not recorded
    {/if}
{/snippet}

<save-conflict>
    <header>Pick which save to load</header>

    <save>Last local save: {@render savedAt(conflict.deviceSave)}</save>
    <save>Last cloud save: {@render savedAt(conflict.accountSave)}</save>

    <button onclick={() => load(conflict.deviceSave)}>Local save</button>
    <button onclick={() => load(conflict.accountSave)}>Cloud save</button>
</save-conflict>
