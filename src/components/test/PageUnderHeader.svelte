<script>
    import Header from "@components/Header.svelte";
    import SmallScreenTitle from "@components/SmallScreenTitle.svelte";

    let { game, name, isPageOpen = true } = $props();
</script>

<Header {game} showActiveSchedule={() => {}}>
    <main>
        {#if isPageOpen}
            <SmallScreenTitle {name} />
        {/if}
    </main>
</Header>
