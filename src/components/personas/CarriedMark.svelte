<script>
    import { VERSION } from "@constants";

    let { versions } = $props();

    const isCarried = $derived(Boolean(versions.carried));
    const label = $derived(isCarried ? "Carried" : "Not carried");

    const toggleVersion = () => versions.toggle(VERSION.carried);
    const onclick = $derived(isCarried ? toggleVersion : versions.carry);
</script>

<carried-mark data-carried={isCarried} title={label}>
    Carried
    <button aria-label={label} {onclick}></button>
</carried-mark>
