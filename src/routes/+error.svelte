<script>
    import { page } from "$app/state";

    import PageTitle from "@components/PageTitle.svelte";
</script>

<PageTitle name={page.error.message} />

<section>
    <header>{page.status}</header>

    <message>{page.error.message}</message>
</section>
