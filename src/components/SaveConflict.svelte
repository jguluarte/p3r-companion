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

    <save>
        <last-saved>
            Last local save: {@render lastModified(conflict.deviceSave)}
        </last-saved>

        <button onclick={() => load(conflict.deviceSave)}>Local save</button>
    </save>

    <save>
        <last-saved>
            Last cloud save: {@render lastModified(conflict.accountSave)}
        </last-saved>

        <button onclick={() => load(conflict.accountSave)}>Cloud save</button>
    </save>
</save-conflict>
