<script>
    import Header from "@components/Header.svelte";
    import PageName from "@components/PageName.svelte";

    let { game, name, isPageOpen = true } = $props();
</script>

<Header {game} showActiveSchedule={() => {}}>
    <main>
        {#if isPageOpen}
            <PageName {name} />
        {/if}
    </main>
</Header>
