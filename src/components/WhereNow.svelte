<script>
    let { date, timeOfDay, onclick } = $props();
</script>

<button type="button" aria-label="Go to where you are now" {onclick}>
    <b>{date}</b> ~ <span class="time-of-day">{timeOfDay}</span>
</button>

<style>
    button {
        flex: 1;
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-box-pack: center;
        -webkit-line-clamp: 2;
        overflow: hidden;
        padding: 0 8px;

        font: inherit;
        font-size: 13px;
        line-height: 1.2;
        text-align: left;
        color: var(--dim);

        background: none;
        border-color: transparent;
    }

    button:hover {
        border-color: var(--line);
    }

    b {
        color: var(--ink);
        font-weight: 600;
    }

    .time-of-day {
        font: 700 11px/1.3 var(--mono-font);
        text-transform: uppercase;
        letter-spacing: 0.05em;
    }

    @media (min-width: 724px) {
        button {
            font-size: 15px;
        }

        .time-of-day {
            font-size: 13px;
        }
    }

    @media (max-width: 723px) {
        button {
            min-height: var(--bar-button-size);
            background: var(--surface);
            border-color: var(--line);
        }
    }
</style>
