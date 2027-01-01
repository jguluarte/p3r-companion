<script>
    let { label, value, min, max, onchange } = $props();

    const lower = () => onchange(value - 1);
    const raise = () => onchange(value + 1);

    const selectText = ({ currentTarget: input }) => input.select();

    function changeToTyped({ currentTarget: input }) {
        const typed = parseInt(input.value);
        const inRange = Math.min(Math.max(typed, min), max);

        if (!Number.isNaN(typed)) onchange(inRange);

        input.value = value;
    }
</script>

<!-- iOS Safari shows no pressed button without a touch listener -->
<value class="editable" role="group" ontouchstart={() => {}}>
    <button
        aria-label="Lower {label}"
        disabled={value === min}
        onclick={lower}
    ></button>

    <label>
        <input
            aria-label={label}
            inputmode="numeric"
            {value}
            onfocus={selectText}
            onchange={changeToTyped}
        />
    </label>

    <button
        aria-label="Raise {label}"
        disabled={value === max}
        onclick={raise}
    ></button>
</value>
