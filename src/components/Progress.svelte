<script>
    let { percentDone } = $props();
</script>

<div class="track">
    <div class="filled" style:width="{percentDone}%"></div>
</div>

<style>
    .track {
        height: 3px;
        background: var(--line);
        overflow: hidden;
    }

    .filled {
        height: 100%;
        background: var(--accent);
    }
</style>
