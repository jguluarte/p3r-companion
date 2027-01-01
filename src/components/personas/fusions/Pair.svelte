<script>
    import Persona from "./Persona.svelte";

    let { operator, personas } = $props();

    const [first, second] = $derived(personas);
</script>

<pair>
    <Persona persona={first} />
    <operator data-type={operator}></operator>
    <Persona persona={second} />
</pair>
