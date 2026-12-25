<script>
    import { page } from "$app/state";
    import { setContext } from "svelte";
    import { CompletedFilter } from "@components/schedule/completed-filter.svelte.js";

    let { children } = $props();

    setContext(CompletedFilter.key, new CompletedFilter(() => page.data.game));
</script>

{@render children()}
