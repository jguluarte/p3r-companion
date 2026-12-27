<script>
    import { setContext } from "svelte";
    import { page } from "$app/state";

    import Settings from "@components/Settings.svelte";
    import GameState from "@components/GameState.svelte";
    import { ExtraTitle, arrive } from "@components/extra-title.svelte.js";

    let {
        game,
        showActiveSchedule,
        isBehindPrompt,
        height = $bindable(),
        children,
    } = $props();

    const extraTitle = new ExtraTitle(() => height);

    setContext(ExtraTitle.key, extraTitle);

    const tabs = [
        { route: "/", name: "Schedule" },
        { route: "/social", name: "Social" },
        { route: "/personas", name: "Personas" },
        { route: "/skills", name: "Skills" },
    ];

    const topRoute = $derived(
        page.route.id?.split("/", 2).join("/")
    );

    const getCurrent = (tab) => tab.route === topRoute ? "page" : undefined;
</script>

<!-- Behind a prompt the header is out of reach. A custom element's attribute
     is written as text, so one that is off is left out -->
<app-header inert={isBehindPrompt || null} bind:offsetHeight={height}>
    <group>
        <Settings {game} />
        <GameState {game} onclick={showActiveSchedule} />
    </group>

    {#if extraTitle.shouldRender()}
        <extra-title aria-hidden="true" transition:arrive>
            {extraTitle.text}
        </extra-title>
    {/if}

    <nav aria-label="Sections">
        {#each tabs as tab (tab.route)}
            <tab>
                <a href="#{tab.route}" aria-current={getCurrent(tab)}>
                    {tab.name}
                </a>
            </tab>
        {/each}
    </nav>
</app-header>

{@render children?.()}
