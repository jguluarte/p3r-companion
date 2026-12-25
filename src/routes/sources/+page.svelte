<script>
    import PageTitle from "@components/PageTitle.svelte";

    let { data } = $props();

    const siteOf = (url) => new URL(url).hostname.replace(/^www\./, "");
</script>

<PageTitle name="Sources" />

<section>
    <header>Sources</header>

    <intro>
        Pages read to build and check the game data, by what each was used for
    </intro>

    <credit-list>
        {#each data.credits as credit (credit.data)}
            <credit>
                <used-for>{credit.data}</used-for>

                {#each credit.sources as url (url)}
                    <a href={url}>{siteOf(url)}</a>
                {/each}
            </credit>
        {/each}
    </credit-list>
</section>
