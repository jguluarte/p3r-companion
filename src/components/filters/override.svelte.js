export class Override {
    summary = "shown";
    isOn = $state(false);

    constructor(title) {
        this.title = title;
    }

    clear = () => {
        this.isOn = false;
    };
}
