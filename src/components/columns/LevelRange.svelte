<script>
    import { MIN_LEVEL, MAX_LEVEL } from "@constants";

    let { filter } = $props();
</script>

<range>
    <label>
        From
        <input
            type="number"
            inputmode="numeric"
            placeholder={MIN_LEVEL}
            bind:value={filter.lowest}
        />
    </label>

    <label>
        To
        <input
            type="number"
            inputmode="numeric"
            placeholder={MAX_LEVEL}
            bind:value={filter.highest}
        />
    </label>
</range>
