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

    get center() {
        return (this.left + this.right) / 2;
    }

    get middle() {
        return (this.top + this.bottom) / 2;
    }

    isAdjacentTo(other) {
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

        return this.describeFailure(...boxes);
    }
}

export class HasNoOverflow extends LayoutCheck {
    describeFailure(box) {
        const { scrollWidth, clientWidth } = box.element;
        const overflow = scrollWidth - clientWidth;

        if (overflow <= 0) return;

        return `${box.name}'s content runs ${px(overflow)} over its width`;
    }
}

export class FitsInside extends LayoutCheck {
    describeFailure(box, frame) {
        const reach = Math.max(
            frame.left - box.left,
            box.right - frame.right,
            frame.top - box.top,
            box.bottom - frame.bottom,
        );

        if (reach <= HALF_PIXEL) return;

        return `${box.name} runs ${px(reach)} past ${frame.name}`;
    }
}

export class EdgeAlignBoth extends LayoutCheck {
    describeFailure(box, other) {
        const left = Math.abs(box.left - other.left);
        const right = Math.abs(box.right - other.right);

        if (left <= HALF_PIXEL && right <= HALF_PIXEL) return;

        const gaps = `${px(left)} at the left, ${px(right)} at the right`;

        return `${box.name} misses ${other.name}'s edges: ${gaps}`;
    }
}

export class EdgeAlignRight extends LayoutCheck {
    describeFailure(box, other) {
        const offset = box.right - other.right;

        if (Math.abs(offset) <= HALF_PIXEL) return;

        const side = offset > 0 ? "past" : "before";
        const end = `${px(offset)} ${side} ${other.name}'s right edge`;

        return `${box.name} ends ${end}`;
    }
}

export class EdgeAlignRightWhenNotAdjacent extends EdgeAlignRight {
    constructor(box, { to, within }) {
        super(box, within, to);
    }

    describeFailure(box, frame, other) {
        if (box.isAdjacentTo(other)) return;

        return super.describeFailure(box, frame);
    }
}

export class IsCentered extends LayoutCheck {
    describeFailure(box, frame) {
        const offset = box.center - frame.center;

        if (Math.abs(offset) <= HALF_PIXEL) return;

        const side = offset > 0 ? "right" : "left";
        const place = `${px(offset)} ${side} of ${frame.name}'s center`;

        return `${box.name} sits ${place}`;
    }
}

export class IsFullyVisible extends LayoutCheck {
    describeFailure(box) {
        const ancestors = [...this.#ancestorsOf(box.element)];
        const clips = ancestors.filter(this.#isClipping);
        const cuts = clips.map((clip) => this.#cutInto(box, new Box(clip)));
        const cut = Math.max(0, ...cuts);

        if (cut <= HALF_PIXEL) return;

        return `${box.name} is cut off by ${px(cut)}`;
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

export class DoesNotOverlap extends LayoutCheck {
    describeFailure(box, other) {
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
    describeFailure(box) {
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

export class DoesNotBreakWords extends LayoutCheck {
    describeFailure(box) {
        const texts = [...textsIn(box.element)];
        const [brokenWord] = texts.flatMap((text) => this.#brokenWordsIn(text));

        if (!brokenWord) return;

        return `${box.name} breaks the word "${brokenWord}"`;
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

export class AlignsBaselinesWhenAdjacent extends LayoutCheck {
    describeFailure(box, other) {
        if (!box.isAdjacentTo(other)) return;

        const baseline = this.#lastBaselineOf(box.element);
        const otherBaseline = this.#lastBaselineOf(other.element);
        const offset = baseline - otherBaseline;

        if (Math.abs(offset) <= HALF_PIXEL) return;

        const side = offset > 0 ? "below" : "above";
        const place = `${px(offset)} ${side} ${other.name}'s`;

        return `${box.name}'s baseline is ${place}`;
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

export class EdgeAlignLeftWhenWrapped extends LayoutCheck {
    constructor(box, { below, within }) {
        super(box, below, within);
    }

    describeFailure(box, above, frame) {
        const isWrapped = box.top > above.bottom - HALF_PIXEL;

        if (!isWrapped) return;

        const offset = box.left - frame.left;

        if (Math.abs(offset) <= HALF_PIXEL) return;

        const start = `${px(offset)} off ${frame.name}'s left edge`;

        return `${box.name}, wrapped under ${above.name}, starts ${start}`;
    }
}

class HasGap extends LayoutCheck {
    constructor(first, second, { exactly }) {
        super(first, second);

        this.expectedGap = exactly;
    }
}

export class HasHorizontalGapWhenAdjacent extends HasGap {
    describeFailure(first, second) {
        if (!first.isAdjacentTo(second)) return;

        const gap = second.left - first.right;

        if (Math.abs(gap - this.expectedGap) <= HALF_PIXEL) return;

        const side = gap < 0 ? "before" : "after";
        const start = `${px(gap)} ${side} ${first.name}'s end`;
        const expected = `${px(this.expectedGap)} after`;

        return `${second.name} starts ${start}, not ${expected}`;
    }
}

export class HasVerticalGap extends HasGap {
    describeFailure(first, second) {
        const gap = second.top - first.bottom;

        if (Math.abs(gap - this.expectedGap) <= HALF_PIXEL) return;

        const side = gap < 0 ? "above" : "below";
        const start = `${px(gap)} ${side} ${first.name}'s bottom`;
        const expected = `${px(this.expectedGap)} below`;

        return `${second.name} starts ${start}, not ${expected}`;
    }
}

export class MatchesHeightWhenAdjacent extends LayoutCheck {
    describeFailure(box, other) {
        if (!box.isAdjacentTo(other)) return;

        const offset = box.height - other.height;

        if (Math.abs(offset) <= HALF_PIXEL) return;

        const size = offset > 0 ? "taller" : "shorter";

        return `${box.name} is ${px(offset)} ${size} than ${other.name}`;
    }
}

export class MatchesLineHeight extends LayoutCheck {
    describeFailure(box, text) {
        const { lineHeight } = getComputedStyle(text.element);
        const offset = box.height - parseFloat(lineHeight);

        if (Math.abs(offset) <= HALF_PIXEL) return;

        const size = offset > 0 ? "taller" : "shorter";
        const difference = `${px(offset)} ${size}`;

        return `${box.name} is ${difference} than one line of ${text.name}`;
    }
}

export class IsAdjacent extends LayoutCheck {
    describeFailure(box, other) {
        if (box.isAdjacentTo(other)) return;

        const side = box.top < other.top ? "above" : "below";

        return `${box.name} sits ${side} ${other.name}, not beside it`;
    }
}

export class IsHoverable extends LayoutCheck {
    describeFailure(box) {
        const { scrollX, scrollY } = window;

        this.#scrollIntoWindow(box);
        const isHovered = this.#isHoveredAtMiddle(new Box(box.element));
        window.scrollTo(scrollX, scrollY);

        if (isHovered) return;

        return `${box.name} can't be hovered at its middle`;
    }

    // elementFromPoint finds nothing outside the window, and
    // scrollIntoView would scroll Storybook's own window too
    #scrollIntoWindow(box) {
        window.scrollBy(0, box.middle - window.innerHeight / 2);
    }

    #isHoveredAtMiddle(box) {
        const hovered = document.elementFromPoint(box.center, box.middle);

        return box.element.contains(hovered);
    }
}

export class IsBelow extends LayoutCheck {
    describeFailure(box, other) {
        const reach = other.bottom - box.top;

        if (reach <= HALF_PIXEL) return;

        return `${box.name} starts ${px(reach)} above ${other.name}'s bottom`;
    }
}

export class IsHidden extends LayoutCheck {
    describeFailure(box) {
        if (!box.element.checkVisibility()) return;

        return `${box.name} is visible`;
    }
}
