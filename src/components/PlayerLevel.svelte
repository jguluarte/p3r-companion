<script>
    import { MIN_LEVEL, MAX_LEVEL } from "@constants";

    let { player } = $props();

    const lower = () => (player.level -= 1);
    const raise = () => (player.level += 1);
</script>

<!-- iOS Safari shows no pressed button without a touch listener -->
<player-level role="group" ontouchstart={() => {}}>
    <button
        aria-label="Lower your level"
        disabled={player.level === MIN_LEVEL}
        onclick={lower}
    >
        −
    </button>

    <level role="status" aria-label="Your level">{player.level}</level>

    <button
        aria-label="Raise your level"
        disabled={player.level === MAX_LEVEL}
        onclick={raise}
    >
        +
    </button>
</player-level>
