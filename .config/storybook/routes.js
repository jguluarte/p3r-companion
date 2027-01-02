import { findBySlug } from "@js/slug.js";

export class StoryRoute {
    constructor(route, storyId) {
        const segments = route.replace(/\[(\w+)\]/g, "(?<$1>[^/]+)");

        this.pattern = new RegExp(`^#${segments}$`);
        this.storyId = storyId;
    }

    storyFor(href) {
        const match = href.match(this.pattern);
        if (!match) return;

        return { id: this.storyId, args: { ...match.groups } };
    }
}

class DetailStoryRoute extends StoryRoute {
    constructor(route, storyId, collection) {
        super(route, storyId);

        this.collection = collection;
    }

    storyFor(href, data) {
        const story = super.storyFor(href);
        if (!story) return;

        const { name } = findBySlug(data[this.collection], story.args.name);

        return { ...story, args: { name } };
    }
}

export const storyRoutes = [
    new StoryRoute("/", "schedule--default"),
    new StoryRoute("/social", "socialbonds--empty"),
    new StoryRoute("/personas", "personas-listview--default"),
    new StoryRoute("/skills", "skills--default"),
    new StoryRoute("/citations", "settings--citations"),

    new DetailStoryRoute(
        "/personas/[name]",
        "personas-detail--compendium-has-jack-frost",
        "personas",
    ),
    new DetailStoryRoute("/skills/[name]", "skills-detail--default", "skills"),
];

export const storyFor = (href, data) =>
    storyRoutes.map((route) => route.storyFor(href, data)).find(Boolean);
