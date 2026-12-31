<script>
    let { label, min, max, value = $bindable() } = $props();

    const lower = () => value -= 1;
    const raise = () => value += 1;

    const isAllowed = (number) =>
        Number.isInteger(number) && number >= min && number <= max;

    function acceptTyped({ target }) {
        const typed = Number(target.value);

        if (isAllowed(typed)) value = typed;
    }

    const selectText = ({ target }) => target.select();
    const showValue = ({ target }) => target.value = value;
</script>

<!-- iOS Safari shows no pressed button without a touch listener -->
<number-field role="group" aria-label={label} ontouchstart={() => {}}>
    <button
        aria-label="Lower {label}"
        disabled={value === min}
        onclick={lower}
    ></button>

    <input
        type="text"
        inputmode="numeric"
        aria-label={label}
        {value}
        onfocus={selectText}
        oninput={acceptTyped}
        onchange={showValue}
    />

    <button
        aria-label="Raise {label}"
        disabled={value === max}
        onclick={raise}
    ></button>
</number-field>
