<script>
    import { LOCALE, DATE_TIME } from "@constants";

    let { game } = $props();

    const timeText = $derived(
        new Date(game.lastSaved).toLocaleString(LOCALE, DATE_TIME)
    );
</script>

{#if game.lastSaved}
    <last-saved>
        Last saved <time datetime={game.lastSaved}>{timeText}</time>
    </last-saved>
{/if}
