<script>
    import { LOCALE, DATE_TIME } from "@constants";

    let { conflict, resolve } = $props();

    const timeText = (save) => {
        return new Date(save.last_modified).toLocaleString(LOCALE, DATE_TIME);
    };
</script>

{#snippet lastModified(save)}
    <time datetime={save.last_modified}>{timeText(save)}</time>
{/snippet}

{#snippet level(save)}
    <button onclick={() => resolve(save.player_level)}>
        Level {save.player_level}
    </button>
{/snippet}

<overlay></overlay>

<save-conflict>
    <header>Which level are you?</header>

    <save>
        <last-saved>
            Last local save: {@render lastModified(conflict.local)}
        </last-saved>

        {@render level(conflict.local)}
    </save>

    <save>
        <last-saved>
            Last cloud save: {@render lastModified(conflict.cloud)}
        </last-saved>

        {@render level(conflict.cloud)}
    </save>
</save-conflict>
