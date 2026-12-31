export class NameFilter {
    title = "Name";
    text = $state("");

    get isOn() {
        return this.summary !== "";
    }

    get canClear() {
        return this.isOn;
    }

    get summary() {
        return this.text.trim();
    }

    clear = () => (this.text = "");

    matches = (named) => this.matchesAny(named);

    matchesAny(...named) {
        const text = this.text.trim().toLowerCase();

        return named.some(({ name }) => name.toLowerCase().includes(text));
    }
}
