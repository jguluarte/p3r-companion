<script>
    let { label, value, min, max, onchange } = $props();

    const selectText = ({ currentTarget: input }) => input.select();

    function changeToTyped({ currentTarget: input }) {
        const typed = parseInt(input.value);
        const inRange = Math.min(Math.max(typed, min), max);

        if (!Number.isNaN(typed)) onchange(inRange);

        input.value = value;
    }
</script>

<value class="editable">
    <label>
        <input
            aria-label={label}
            inputmode="numeric"
            {value}
            onfocus={selectText}
            onchange={changeToTyped}
        />
    </label>
</value>
