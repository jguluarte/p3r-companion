<script>
    import PageTitle from "@components/PageTitle.svelte";

    let { data } = $props();

    const siteOf = (url) => new URL(url).hostname.replace(/^www\./, "");
</script>

<PageTitle name="Citations" />

<section>
    <header>Citations</header>

    <intro>
        Pages read to build and check the game data, by what each was used for
    </intro>

    <!-- TODO(#237 review): this list becomes `<citations>` holding
         `<citation>`, part of the "sources" to "citations" rename marked in
         `_sources.scss`. The plural wrapper is an exception to the rule
         against one: a citation is no code concept, so there is no
         `Citation` class to mistake it for -->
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
