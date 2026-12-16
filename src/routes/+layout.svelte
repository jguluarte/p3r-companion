<script>
    import "../css/page.css";

    import { goto } from "$app/navigation";

    import Header from "@components/Header.svelte";

    let { children } = $props();

    const goToNow = () => goto("#/", { replaceState: true });
</script>

<Header date="4/18" timeOfDay="Evening" {goToNow} />

<main>
    {@render children()}
</main>

<style>
    main {
        max-width: 1400px;
        margin: auto;
        padding: 0 max(12px, env(safe-area-inset-right)) 0
            max(12px, env(safe-area-inset-left));
    }
</style>
