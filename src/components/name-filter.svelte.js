export class NameFilter {
    text = $state("");

    matchesAny(...named) {
        const text = this.text.trim().toLowerCase();

        return named.some(({ name }) => name.toLowerCase().includes(text));
    }
}
