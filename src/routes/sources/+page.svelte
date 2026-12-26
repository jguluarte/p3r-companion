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

    <source-list role="list">
        {#each data.credits as credit (credit.data)}
            <credit role="listitem">
                {credit.data}

                <ul>
                    {#each credit.sources as url (url)}
                        <li><a href={url}>{siteOf(url)}</a></li>
                    {/each}
                </ul>
            </credit>
        {/each}
    </source-list>
</section>
