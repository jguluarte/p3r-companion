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

    <button aria-label="Local save" onclick={() => load(conflict.deviceSave)}>
        <save>
            Last local save: {@render lastModified(conflict.deviceSave)}
        </save>
    </button>

    <button aria-label="Cloud save" onclick={() => load(conflict.accountSave)}>
        <save>
            Last cloud save: {@render lastModified(conflict.accountSave)}
        </save>
    </button>
</save-conflict>
