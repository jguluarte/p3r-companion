<script>
    import { setContext } from "svelte";
    import { NameInHeader } from "@components/name-in-header.svelte.js";

    let { children } = $props();

    const headerHeight = 0;

    setContext(NameInHeader.key, new NameInHeader(() => headerHeight));
</script>

{@render children()}
