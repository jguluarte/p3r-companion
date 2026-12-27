<script>
    import PageTitle from "@components/PageTitle.svelte";
    import Persona from "@components/personas/PersonaDetail.svelte";

    let { data } = $props();

    const persona = $derived(data.persona);

    const recipeLists = () => [...document.querySelectorAll("fusions > group")];

    // Keeps the recipe lists' scroll when the browser's back or forward
    // returns to this Persona, since each Persona's lists are built anew.
    export const snapshot = {
        capture: () => recipeLists().map((list) => list.scrollTop),
        restore: (scrolls) => recipeLists().forEach((list, i) => {
            list.scrollTop = scrolls[i];
        }),
    };
</script>

<PageTitle name={persona.name} />

<Persona {persona} />
