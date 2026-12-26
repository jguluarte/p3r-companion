export class StoryRoute {
    constructor(route, storyId, argsOf = () => ({})) {
        const segments = route.replace(/\[(\w+)\]/g, "(?<$1>[^/]+)");

        this.pattern = new RegExp(`^#${segments}$`);
        this.storyId = storyId;
        this.argsOf = argsOf;
    }

    storyFor(href) {
        const match = href.match(this.pattern);
        if (!match) return;

        return { id: this.storyId, args: this.argsOf(match.groups) };
    }
}

export const storyRoutes = [
    new StoryRoute("/", "schedule-page--completed-hidden"),
    new StoryRoute("/social", "social-page--no-bond-formed"),
    new StoryRoute("/personas", "personas-page--every-persona"),
    new StoryRoute("/skills", "skills-page--every-skill"),
    new StoryRoute("/sources", "sources-page--every-source"),

    new StoryRoute(
        "/personas/[name]",
        "personas-personadetail--default",
        ({ name }) => ({ persona: name }),
    ),
    new StoryRoute(
        "/skills/[name]",
        "skill-page--learned-by-personas",
        ({ name }) => ({ name }),
    ),
];

export const storyFor = (href) =>
    storyRoutes.map((route) => route.storyFor(href)).find(Boolean);
