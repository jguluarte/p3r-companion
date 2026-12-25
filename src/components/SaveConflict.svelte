<script>
    import { LOCALE, DATE_TIME } from "@constants";

    let { conflict, load } = $props();

    const timeText = (save) => {
        return new Date(save.last_modified).toLocaleString(LOCALE, DATE_TIME);
    };
</script>

{#snippet lastModified(save)}
    <time datetime={save.last_modified}>{timeText(save)}</time>
{/snippet}

<overlay></overlay>

<save-conflict>
    <header>Pick which save to load</header>

    <save>Last local save: {@render lastModified(conflict.deviceSave)}</save>
    <save>Last cloud save: {@render lastModified(conflict.accountSave)}</save>

    <button data-save="device" onclick={() => load(conflict.deviceSave)}>
        Local save
    </button>
    <button data-save="account" onclick={() => load(conflict.accountSave)}>
        Cloud save
    </button>
</save-conflict>
