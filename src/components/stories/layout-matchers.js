import { expect } from "storybook/test";

const HALF_PIXEL = 0.5;
const TOUCH_TARGET = 44;
const WORD_WITH_ITS_HYPHEN = /[^\s-]+-?/g;

const px = (length) => `${Math.abs(length).toFixed(1)}px`;

class Point {
    constructor(x, y) {
        this.x = x;
        this.y = y;
    }
}

class Box {
    constructor(element) {
        this.element = element;

        const { left, right, top, bottom } = element.getBoundingClientRect();
        Object.assign(this, { left, right, top, bottom });
    }

    get name() {
        return `<${this.element.localName}>`;
    }

    get width() {
        return this.right - this.left;
    }

    get height() {
        return this.bottom - this.top;
    }

    center() {
        const x = (this.left + this.right) / 2;
        const y = (this.top + this.bottom) / 2;

        return new Point(x, y);
    }

    get insideBorders() {
        const { borderLeftWidth, borderRightWidth } = getComputedStyle(
            this.element,
        );

        return {
            left: this.left + parseFloat(borderLeftWidth),
            right: this.right - parseFloat(borderRightWidth),
        };
    }

    isAdjacentTo(other) {
        return this.top < other.bottom && other.top < this.bottom;
    }
}

function* iterateAncestors(element) {
    let parent = element.parentElement;

    while (parent) {
        yield parent;
        parent = parent.parentElement;
    }
}

function* iterateTextNodes(element) {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);

    while (walker.nextNode()) yield walker.currentNode;
}

function isClipping(element) {
    const { overflowX, overflowY } = getComputedStyle(element);

    return overflowX !== "visible" || overflowY !== "visible";
}

function isOverflowing(child, parent) {
    return [
        parent.left - child.left,
        child.right - parent.right,
        parent.top - child.top,
        child.bottom - parent.bottom,
    ].some((x) => x > HALF_PIXEL);
}

function measureTextBoxes(text, start = 0, end = text.length) {
    const range = document.createRange();

    range.setStart(text, start);
    range.setEnd(text, end);

    return [...range.getClientRects()].filter(({ width }) => width > 0);
}

function isWrapped(boxes) {
    const [firstBox, ...otherBoxes] = boxes.toSorted((a, b) => a.top - b.top);

    const checkForWrappedText = ({ top, bottom }) =>
        (top + bottom) / 2 >= firstBox.bottom;

    return otherBoxes.some(checkForWrappedText);
}

function findWrappedWords(text) {
    const matches = [...text.data.matchAll(WORD_WITH_ITS_HYPHEN)];

    const checkForWrappedWord = (match) => {
        const [word] = match;
        const end = match.index + word.length;

        return isWrapped(measureTextBoxes(text, match.index, end));
    };

    return matches.filter(checkForWrappedWord).map(([word]) => word);
}

function measureLastBaseline(element) {
    const texts = [...iterateTextNodes(element)];
    const lastText = texts.findLast(({ data }) => data.trim());
    const emptyInlineBlock = document.createElement("span");

    emptyInlineBlock.style.display = "inline-block";
    lastText.after(emptyInlineBlock);

    const baseline = emptyInlineBlock.getBoundingClientRect().bottom;
    emptyInlineBlock.remove();

    return baseline;
}

function findElementAtCenter(element) {
    const { scrollX, scrollY } = window;
    const center = new Box(element).center();

    window.scrollBy(0, center.y - window.innerHeight / 2);

    const { x, y } = new Box(element).center();
    const elementAtCenter = document.elementFromPoint(x, y);

    window.scrollTo(scrollX, scrollY);

    return elementAtCenter;
}

export function measureGap(element, other) {
    const box = new Box(element);
    const otherBox = new Box(other);

    const [upper, lower] =
        box.top < otherBox.top ? [box, otherBox] : [otherBox, box];

    return lower.top - upper.bottom;
}

expect.extend({
    toBeCloserTo(element, other, { than: distance }) {
        const box = new Box(element);
        const otherBox = new Box(other);

        const gap = measureGap(element, other);
        const place = `${px(gap)} from ${otherBox.name}`;

        return {
            pass: distance - gap > HALF_PIXEL,
            message: () => `${box.name} is ${place}, not under ${px(distance)}`,
        };
    },

    toBeBelow(element, other) {
        const box = new Box(element);
        const otherBox = new Box(other);

        const reach = otherBox.bottom - box.top;
        const start = `${px(reach)} above ${otherBox.name}'s bottom`;

        return {
            pass: reach <= HALF_PIXEL,
            message: () => `${box.name} starts ${start}`,
        };
    },

    toBeRightOf(element, other) {
        const box = new Box(element);
        const otherBox = new Box(other);

        const reach = otherBox.right - box.left;
        const start = `${px(reach)} before ${otherBox.name}'s right edge`;

        return {
            pass: reach <= HALF_PIXEL,
            message: () => `${box.name} starts ${start}`,
        };
    },

    toBeDirectlyRightOf(element, other) {
        const box = new Box(element);
        const otherBox = new Box(other);

        const offset = box.left - otherBox.right;
        const side = offset > 0 ? "past" : "before";
        const start = `${px(offset)} ${side} ${otherBox.name}'s right edge`;

        return {
            pass: Math.abs(offset) <= HALF_PIXEL,
            message: () => `${box.name} starts ${start}`,
        };
    },

    toBeAdjacentTo(element, other) {
        const box = new Box(element);
        const otherBox = new Box(other);

        const side = box.top < otherBox.top ? "above" : "below";
        const place = `${side} ${otherBox.name}, not beside it`;

        return {
            pass: box.isAdjacentTo(otherBox),
            message: () => `${box.name} sits ${place}`,
        };
    },

    toBeCenteredWithin(element, frame) {
        const box = new Box(element);
        const frameBox = new Box(frame);

        const offset = box.center().x - frameBox.center().x;
        const side = offset > 0 ? "right" : "left";
        const place = `${px(offset)} ${side} of ${frameBox.name}'s center`;

        return {
            pass: Math.abs(offset) <= HALF_PIXEL,
            message: () => `${box.name} sits ${place}`,
        };
    },

    toBeCenteredBetween(element, left, right) {
        const box = new Box(element);
        const leftBox = new Box(left);
        const rightBox = new Box(right);

        const before = box.left - leftBox.right;
        const after = rightBox.left - box.right;
        const gaps = `${px(before)} at the left, ${px(after)} at the right`;

        return {
            pass: Math.abs(before - after) <= HALF_PIXEL,
            message: () => `${box.name} is off center: ${gaps}`,
        };
    },

    alignedWith(element, other) {
        const box = new Box(element);
        const otherBox = new Box(other);

        const left = Math.abs(box.left - otherBox.left);
        const right = Math.abs(box.right - otherBox.right);
        const gaps = `${px(left)} at the left, ${px(right)} at the right`;
        const edges = `${otherBox.name}'s edges: ${gaps}`;

        return {
            pass: left <= HALF_PIXEL && right <= HALF_PIXEL,
            message: () => `${box.name} misses ${edges}`,
        };
    },

    leftAlignedWith(element, other) {
        const box = new Box(element);
        const otherBox = new Box(other);

        const offset = box.left - otherBox.left;
        const side = offset > 0 ? "past" : "before";
        const start = `${px(offset)} ${side} ${otherBox.name}'s left edge`;

        return {
            pass: Math.abs(offset) <= HALF_PIXEL,
            message: () => `${box.name} starts ${start}`,
        };
    },

    rightAlignedWith(element, other) {
        const box = new Box(element);
        const otherBox = new Box(other);

        const offset = box.right - otherBox.right;
        const side = offset > 0 ? "past" : "before";
        const end = `${px(offset)} ${side} ${otherBox.name}'s right edge`;

        return {
            pass: Math.abs(offset) <= HALF_PIXEL,
            message: () => `${box.name} ends ${end}`,
        };
    },

    toMeetLeftBorderOf(element, frame) {
        const box = new Box(element);
        const frameBox = new Box(frame);

        const offset = box.left - frameBox.insideBorders.left;
        const side = offset > 0 ? "past" : "before";
        const start = `${px(offset)} ${side} ${frameBox.name}'s left border`;

        return {
            pass: Math.abs(offset) <= HALF_PIXEL,
            message: () => `${box.name} starts ${start}`,
        };
    },

    toMeetRightBorderOf(element, frame) {
        const box = new Box(element);
        const frameBox = new Box(frame);

        const offset = box.right - frameBox.insideBorders.right;
        const side = offset > 0 ? "past" : "before";
        const end = `${px(offset)} ${side} ${frameBox.name}'s right border`;

        return {
            pass: Math.abs(offset) <= HALF_PIXEL,
            message: () => `${box.name} ends ${end}`,
        };
    },

    toBeClearOfSidesOf(element, frame) {
        const box = new Box(element);
        const frameBox = new Box(frame);

        const { left, right } = frameBox.insideBorders;
        const space = Math.min(box.left - left, right - box.right);
        const sides = `${frameBox.name}'s sides`;

        return {
            pass: space > HALF_PIXEL,
            message: () => `${box.name} touches or crosses ${sides}`,
        };
    },

    toBeAt(element, place) {
        const box = new Box(element);

        const fromLeft = box.left - place.left;
        const fromTop = box.top - place.top;

        const across = `${px(fromLeft)} ${fromLeft > 0 ? "right" : "left"}`;
        const down = `${px(fromTop)} ${fromTop > 0 ? "below" : "above"}`;

        return {
            pass: Math.hypot(fromLeft, fromTop) <= HALF_PIXEL,
            message: () => `${box.name} is ${across} and ${down} its place`,
        };
    },

    toShareBaselineWith(element, other) {
        const box = new Box(element);
        const otherBox = new Box(other);

        const baseline = measureLastBaseline(element);
        const offset = baseline - measureLastBaseline(other);
        const side = offset > 0 ? "below" : "above";
        const place = `${px(offset)} ${side} ${otherBox.name}'s`;

        return {
            pass: Math.abs(offset) <= HALF_PIXEL,
            message: () => `${box.name}'s baseline is ${place}`,
        };
    },

    toHaveSameHeightAs(element, other) {
        const box = new Box(element);
        const otherBox = new Box(other);

        const offset = box.height - otherBox.height;
        const size = offset > 0 ? "taller" : "shorter";
        const difference = `${px(offset)} ${size}`;

        return {
            pass: Math.abs(offset) <= HALF_PIXEL,
            message: () => `${box.name} is ${difference} than ${otherBox.name}`,
        };
    },

    toBeFingerPressable(element) {
        const box = new Box(element);
        const size = `${px(box.width)} × ${px(box.height)}`;

        return {
            pass: Math.min(box.width, box.height) >= TOUCH_TARGET,
            message: () => `${box.name} is ${size}, small for a finger`,
        };
    },

    toBeDiscreteFrom(element, other) {
        const box = new Box(element);
        const otherBox = new Box(other);

        const right = Math.min(box.right, otherBox.right);
        const bottom = Math.min(box.bottom, otherBox.bottom);
        const width = right - Math.max(box.left, otherBox.left);
        const height = bottom - Math.max(box.top, otherBox.top);
        const area = `${px(width)} × ${px(height)}`;

        return {
            pass: width <= HALF_PIXEL || height <= HALF_PIXEL,
            message: () => `${box.name} overlaps ${otherBox.name} by ${area}`,
        };
    },

    toCoverTopLeftCornerOf(element, other) {
        const box = new Box(element);
        const otherBox = new Box(other);

        const { left, top } = otherBox;
        const coversLeftEdge = box.left < left && left < box.right;
        const coversTopEdge = box.top < top && top < box.bottom;

        const center = box.center();
        const fromLeft = center.x - left;
        const fromTop = center.y - top;

        const across = `${px(fromLeft)} ${fromLeft > 0 ? "right" : "left"}`;
        const down = `${px(fromTop)} ${fromTop > 0 ? "below" : "above"}`;
        const place = `${across} and ${down} ${otherBox.name}'s top left`;

        return {
            pass: coversLeftEdge && coversTopEdge,
            message: () => `${box.name}'s center is ${place}`,
        };
    },

    containedInside(element, frame) {
        const box = new Box(element);
        const frameBox = new Box(frame);

        return {
            pass: !isOverflowing(box, frameBox),
            message: () => `${box.name} runs past ${frameBox.name}`,
        };
    },

    toBeFullyVisible(element) {
        const box = new Box(element);

        const isClipped = [...iterateAncestors(element)]
            .filter(isClipping)
            .some((ancestor) => isOverflowing(box, new Box(ancestor)));

        return {
            pass: !isClipped,
            message: () => `${box.name} is clipped`,
        };
    },

    toOverflow(element) {
        const box = new Box(element);

        const overflow = element.scrollWidth - element.clientWidth;
        const width = `${px(overflow)} over its width`;

        return {
            pass: overflow > 0,
            message: () => `${box.name}'s content runs ${width}`,
        };
    },

    toBeWrapped(element) {
        const box = new Box(element);

        const texts = [...iterateTextNodes(element)];
        const textBoxes = texts.flatMap((text) => measureTextBoxes(text));

        return {
            pass: isWrapped(textBoxes),
            message: () => `${box.name} wraps`,
        };
    },

    toWrapWords(element) {
        const box = new Box(element);

        const texts = [...iterateTextNodes(element)];
        const [word] = texts.flatMap((text) => findWrappedWords(text));

        return {
            pass: Boolean(word),
            message: () => `${box.name} wraps the word "${word}"`,
        };
    },

    toBeHoverable(element) {
        const box = new Box(element);

        return {
            pass: element.contains(findElementAtCenter(element)),
            message: () => `${box.name} can't be hovered at its center`,
        };
    },
});
