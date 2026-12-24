<script>
    import SocialBond from "./SocialBond.svelte";

    let { socialBonds } = $props();
</script>

{#if socialBonds.length}
    <social-bond-list>
        {#each socialBonds as bond (bond.arcana.name)}
            <SocialBond {bond} />
        {/each}
    </social-bond-list>
{:else}
    <p>
        A Social Bond shows here once you complete its rank 1 on the Schedule.
    </p>
{/if}
