export class NameFilter {
    text = $state("");

    get isActive() {
        return this.text.trim() !== "";
    }

    clear = () => (this.text = "");

    matches = (named) => this.matchesAny(named);

    matchesAny(...named) {
        const text = this.text.trim().toLowerCase();

        return named.some(({ name }) => name.toLowerCase().includes(text));
    }
}
