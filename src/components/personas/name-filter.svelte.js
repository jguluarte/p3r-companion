export class NameFilter {
    text = $state("");

    matchesAny(...personas) {
        const text = this.text.trim().toLowerCase();

        return personas.some(({ name }) => name.toLowerCase().includes(text));
    }
}
