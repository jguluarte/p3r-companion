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
    new StoryRoute("/", "schedule-page--completed-hidden"),
    new StoryRoute("/social", "social-page--no-bond-formed"),
    new StoryRoute("/personas", "personas-page--every-persona"),
    new StoryRoute("/skills", "skills-page--every-skill"),
    new StoryRoute("/citations", "citations-page--every-citation"),

    new StoryRoute("/personas/[name]", "personas-personadetail--default"),
    new StoryRoute("/skills/[name]", "skill-page--learned-by-personas"),
];

export const storyFor = (href) =>
    storyRoutes.map((route) => route.storyFor(href)).find(Boolean);
