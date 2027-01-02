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

export const storyRoutes = [
    new StoryRoute("/", "schedule--default"),
    new StoryRoute("/personas", "personas-listview--default"),
    new StoryRoute("/party", "party--empty"),
    new StoryRoute("/social", "socialbonds--empty"),
    new StoryRoute("/skills", "skills--default"),
    new StoryRoute("/citations", "settings--citations"),

    new StoryRoute(
        "/personas/[name]",
        "personas-detail--compendium-has-jack-frost",
    ),
    new StoryRoute("/skills/[name]", "skills-detail--default"),
];

export const storyFor = (href) =>
    storyRoutes.map((route) => route.storyFor(href)).find(Boolean);
