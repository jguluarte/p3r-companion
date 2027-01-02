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
    new StoryRoute("/", "schedule--settings-should-show-completed-false"),
    new StoryRoute("/social", "socialbonds--no-bond-formed"),
    new StoryRoute("/personas", "personas-listview--player-level-99"),
    new StoryRoute("/skills", "skills--sorted-by-name"),
    new StoryRoute("/citations", "settings-citations--all-citations"),

    new StoryRoute(
        "/personas/[name]",
        "personas-detail--compendium-has-jack-frost",
    ),
    new StoryRoute("/skills/[name]", "skills-detail--every-learner-shown"),
];

export const storyFor = (href) =>
    storyRoutes.map((route) => route.storyFor(href)).find(Boolean);
