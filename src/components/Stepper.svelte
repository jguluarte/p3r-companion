<script>
    let { value = $bindable(), label, min, max } = $props();

    const lower = () => (value -= 1);
    const raise = () => (value += 1);

    const selectText = ({ currentTarget: input }) => input.select();

    function enterValue({ currentTarget: input }) {
        const typed = parseInt(input.value);

        if (!Number.isNaN(typed)) value = Math.min(Math.max(typed, min), max);

        input.value = value;
    }
</script>

<!-- iOS Safari shows no pressed button without a touch listener -->
<stepper role="group" ontouchstart={() => {}}>
    <button
        aria-label="Lower {label}"
        disabled={value === min}
        onclick={lower}
    ></button>

    <input
        aria-label={label}
        inputmode="numeric"
        {value}
        onclick={selectText}
        onchange={enterValue}
    />

    <button
        aria-label="Raise {label}"
        disabled={value === max}
        onclick={raise}
    ></button>
</stepper>
