<script>
    import { LOCALE, DATE_TIME } from "@constants";

    let { conflict, load } = $props();

    const timeText = (save) => {
        return new Date(save.last_modified).toLocaleString(LOCALE, DATE_TIME);
    };

    const { deviceSave, accountSave } = $derived(conflict);
</script>

{#snippet lastModified(save)}
    <time datetime={save.last_modified}>{timeText(save)}</time>
{/snippet}

<overlay></overlay>

<save-conflict>
    <header>Pick which save to load</header>

    <choice>
        <save>Last local save: {@render lastModified(deviceSave)}</save>
        <button onclick={() => load(deviceSave)}>Local save</button>
    </choice>

    <choice>
        <save>Last cloud save: {@render lastModified(accountSave)}</save>
        <button onclick={() => load(accountSave)}>Cloud save</button>
    </choice>
</save-conflict>
