<script>
    let { isRegistered } = $props();

    const label = $derived(isRegistered ? "Registered" : "Not registered");
</script>

<registration
    data-registered={isRegistered}
    role="img"
    aria-label={label}
    title={label}
></registration>
