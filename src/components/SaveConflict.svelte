<script>
    import { LOCALE, DATE_TIME } from "@constants";

    let { conflict, load } = $props();

    const id = $props.id();

    const timeText = (save) => {
        return new Date(save.last_modified).toLocaleString(LOCALE, DATE_TIME);
    };
</script>

<!-- the time describes its choice, so the choice is named by its save alone -->
{#snippet choice(name, save, timeId)}
    <button aria-describedby={timeId} onclick={() => load(save)}>
        {name}

        <time id={timeId} datetime={save.last_modified} aria-hidden="true">
            {timeText(save)}
        </time>
    </button>
{/snippet}

<overlay></overlay>

<save-conflict>
    <header>Pick which save to load</header>

    {@render choice("Local save", conflict.deviceSave, `${id}-device`)}
    {@render choice("Cloud save", conflict.accountSave, `${id}-account`)}
</save-conflict>
