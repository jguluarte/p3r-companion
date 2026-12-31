const wordsIn = (text) => text.toLowerCase().split(/\s+/).filter(Boolean);

export class Filter {
    constructor(text, field = text) {
        this.text = text;
        this.field = field;
    }

    isSuggestedBy(typed) {
        const words = wordsIn(this.text);
        const startsAWord = (typedWord) =>
            words.some((word) => word.startsWith(typedWord));

        return wordsIn(typed).every(startsAWord);
    }
}
