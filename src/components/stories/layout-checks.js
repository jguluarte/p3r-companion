const HALF_PIXEL = 0.5;

const px = (length) => `${Math.abs(length).toFixed(1)}px`;

function* textsIn(element) {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);

    while (walker.nextNode()) yield walker.currentNode;
}

const rectsOf = (range) => {
    return [...range.getClientRects()].filter(({ width }) => width > 0);
};

const countLines = (rects) => {
    let lines = 0;
    let lineBottom = -Infinity;

    for (const { top, bottom } of rects.toSorted((a, b) => a.top - b.top)) {
        const middle = (top + bottom) / 2;

        if (middle < lineBottom) continue;

        lines += 1;
        lineBottom = bottom;
    }

    return lines;
};

class Box {
    constructor(element) {
        this.element = element;

        const { left, right, top, bottom } = element.getBoundingClientRect();
        Object.assign(this, { left, right, top, bottom });
    }

    get name() {
        return `<${this.element.localName}>`;
    }

    get height() {
        return this.bottom - this.top;
    }

    isBeside(other) {
        return this.top < other.bottom && other.top < this.bottom;
    }
}

class LayoutCheck {
    #elements;

    constructor(...elements) {
        this.#elements = elements;
    }

    get failure() {
        const boxes = this.#elements.map((element) => new Box(element));

        return this.failureOf(...boxes);
    }
}

export class StaysInWidth extends LayoutCheck {
    failureOf(box) {
        const { scrollWidth, clientWidth } = box.element;
        const overflow = scrollWidth - clientWidth;

        if (overflow <= 0) return;

        return `${box.name}'s content runs ${px(overflow)} over its width`;
    }
}

export class FitsInside extends LayoutCheck {
    failureOf(box, frame) {
        const reach = Math.max(frame.left - box.left, box.right - frame.right);

        if (reach <= HALF_PIXEL) return;

        return `${box.name} runs ${px(reach)} past ${frame.name}`;
    }
}

export class SharesLeftAndRight extends LayoutCheck {
    failureOf(box, frame) {
        const left = Math.abs(box.left - frame.left);
        const right = Math.abs(box.right - frame.right);

        if (left <= HALF_PIXEL && right <= HALF_PIXEL) return;

        const gaps = `${px(left)} at the left, ${px(right)} at the right`;

        return `${box.name} misses ${frame.name}'s edges: ${gaps}`;
    }
}

export class SharesRightEdge extends LayoutCheck {
    failureOf(box, other) {
        const gap = other.right - box.right;

        if (Math.abs(gap) <= HALF_PIXEL) return;

        const side = gap > 0 ? "before" : "past";

        return `${box.name} ends ${px(gap)} ${side} ${other.name}'s right edge`;
    }
}

export class ShowsWhole extends LayoutCheck {
    failureOf(box) {
        const ancestors = [...this.#ancestorsOf(box.element)];
        const clips = ancestors.filter(this.#isClipping);
        const cuts = clips.map((clip) => this.#cutInto(box, new Box(clip)));
        const cut = Math.max(0, ...cuts);

        if (cut <= HALF_PIXEL) return;

        return `${box.name} is cut by ${px(cut)}`;
    }

    *#ancestorsOf(element) {
        let parent = element.parentElement;

        while (parent) {
            yield parent;
            parent = parent.parentElement;
        }
    }

    #isClipping(element) {
        const { overflowX, overflowY } = getComputedStyle(element);

        return overflowX !== "visible" || overflowY !== "visible";
    }

    #cutInto(box, clip) {
        return Math.max(
            clip.left - box.left,
            box.right - clip.right,
            clip.top - box.top,
            box.bottom - clip.bottom,
        );
    }
}

export class StaysApart extends LayoutCheck {
    failureOf(box, other) {
        const right = Math.min(box.right, other.right);
        const bottom = Math.min(box.bottom, other.bottom);
        const width = right - Math.max(box.left, other.left);
        const height = bottom - Math.max(box.top, other.top);

        if (width <= HALF_PIXEL || height <= HALF_PIXEL) return;

        const area = `${px(width)} × ${px(height)}`;

        return `${box.name} overlaps ${other.name} by ${area}`;
    }
}

export class StaysOnOneLine extends LayoutCheck {
    failureOf(box) {
        const lines = this.#linesOf(box.element);

        if (lines <= 1) return;

        return `${box.name} takes ${lines} lines`;
    }

    #linesOf(element) {
        const range = document.createRange();
        const rects = [...textsIn(element)].flatMap((text) => {
            range.selectNodeContents(text);

            return rectsOf(range);
        });

        return countLines(rects);
    }
}

const WORD_WITH_ITS_HYPHEN = /[^\s-]+-?/g;

export class WrapsBetweenWords extends LayoutCheck {
    failureOf(box) {
        const texts = [...textsIn(box.element)];
        const [brokenWord] = texts.flatMap((text) => this.#brokenWordsIn(text));

        if (!brokenWord) return;

        return `${box.name} breaks inside "${brokenWord}"`;
    }

    #brokenWordsIn(text) {
        const range = document.createRange();
        const matches = [...text.data.matchAll(WORD_WITH_ITS_HYPHEN)];

        const isBroken = (match) => {
            const [word] = match;

            range.setStart(text, match.index);
            range.setEnd(text, match.index + word.length);

            return countLines(rectsOf(range)) > 1;
        };

        return matches.filter(isBroken).map(([word]) => word);
    }
}

export class SharesBaselineBeside extends LayoutCheck {
    failureOf(box, other) {
        if (!box.isBeside(other)) return;

        const baseline = this.#lastBaselineOf(box.element);
        const otherBaseline = this.#lastBaselineOf(other.element);
        const offset = baseline - otherBaseline;

        if (Math.abs(offset) <= HALF_PIXEL) return;

        const side = offset > 0 ? "below" : "above";

        return `${box.name}'s baseline is ${px(offset)} ${side} ${other.name}'s`;
    }

    #lastBaselineOf(element) {
        const texts = [...textsIn(element)];
        const lastText = texts.findLast(({ data }) => data.trim());
        const emptyInlineBlock = document.createElement("span");

        emptyInlineBlock.style.display = "inline-block";
        lastText.after(emptyInlineBlock);

        const baseline = emptyInlineBlock.getBoundingClientRect().bottom;
        emptyInlineBlock.remove();

        return baseline;
    }
}

export class DropsFlushLeft extends LayoutCheck {
    constructor(box, { below, within }) {
        super(box, below, within);
    }

    failureOf(box, above, frame) {
        const isBelow = box.top > above.bottom - HALF_PIXEL;

        if (!isBelow) return;

        const gap = box.left - frame.left;

        if (Math.abs(gap) <= HALF_PIXEL) return;

        return `${box.name} under ${above.name} starts ${px(gap)} off the left`;
    }
}

class StartsSpaced extends LayoutCheck {
    constructor(box, other, { by }) {
        super(box, other);

        this.space = by;
    }
}

export class StartsAfter extends StartsSpaced {
    failureOf(box, other) {
        if (!box.isBeside(other)) return;

        const gap = box.left - other.right;

        if (Math.abs(gap - this.space) <= HALF_PIXEL) return;

        const side = gap < 0 ? "before" : "after";
        const start = `${px(gap)} ${side} ${other.name}'s end`;

        return `${box.name} starts ${start}, not ${px(this.space)} after`;
    }
}

export class StartsBelow extends StartsSpaced {
    failureOf(box, above) {
        const gap = box.top - above.bottom;

        if (Math.abs(gap - this.space) <= HALF_PIXEL) return;

        const side = gap < 0 ? "above" : "below";
        const start = `${px(gap)} ${side} ${above.name}'s bottom`;

        return `${box.name} starts ${start}, not ${px(this.space)} below`;
    }
}

export class MatchesLineHeight extends LayoutCheck {
    failureOf(box, text) {
        const { lineHeight } = getComputedStyle(text.element);
        const offset = box.height - parseFloat(lineHeight);

        if (Math.abs(offset) <= HALF_PIXEL) return;

        const size = offset > 0 ? "taller" : "shorter";

        return `${box.name} is ${px(offset)} ${size} than ${text.name}'s line`;
    }
}

export class StaysBeside extends LayoutCheck {
    failureOf(box, other) {
        if (box.isBeside(other)) return;

        const side = box.top < other.top ? "above" : "below";

        return `${box.name} sits ${side} ${other.name}, not beside it`;
    }
}
