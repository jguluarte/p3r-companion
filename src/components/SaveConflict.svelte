<script>
    import { LOCALE } from "@constants";

    let { conflict, load } = $props();

    const dateAndTime = { dateStyle: "medium", timeStyle: "short" };

    const timeText = (save) => {
        return new Date(save.last_modified).toLocaleString(LOCALE, dateAndTime);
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

    <button onclick={() => load(conflict.deviceSave)}>Local save</button>
    <button onclick={() => load(conflict.accountSave)}>Cloud save</button>
</save-conflict>
