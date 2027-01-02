<script>
    import PageTitle from "@components/PageTitle.svelte";

    let { data } = $props();

    const domain = (url) => new URL(url).hostname.replace(/^www\./, "");
</script>

<PageTitle name="Citations" />

<section>
    <header>Citations</header>

    <intro>
        Pages read to build and check the game data, by what each was used for
    </intro>

    <citations role="list">
        {#each data.citations as citation (citation.data)}
            <citation role="listitem">
                <name>{citation.data}</name>

                <ul>
                    {#each citation.sources as url (url)}
                        <li><a href={url} rel="external">{domain(url)}</a></li>
                    {/each}
                </ul>
            </citation>
        {/each}
    </citations>
</section>
