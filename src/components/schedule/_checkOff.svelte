<script>
    let { schedule, tags, sign, children } = $props();
</script>

<label class:forced={schedule.isForced}>
    <input type="checkbox" />

    <text>
        <tags>
            {#if schedule.isForced}
                <story>Story</story>
            {/if}

            {@render tags?.()}
        </tags>

        {@render sign?.()}

        {schedule.text}

        {@render children?.()}
    </text>
</label>
