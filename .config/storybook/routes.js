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
    new StoryRoute("/", "schedule-schedulepage--completed-hidden"),
    new StoryRoute("/social", "social-socialpage--no-bond-formed"),
    new StoryRoute("/personas", "personas-personaspage--every-persona"),
    new StoryRoute("/skills", "skills-skillspage--every-skill"),
    new StoryRoute("/citations", "settings-citationspage--every-citation"),

    new StoryRoute("/personas/[name]", "personas-personadetail--default"),
    new StoryRoute("/skills/[name]", "skills-skillpage--learned-by-personas"),
];

export const storyFor = (href) =>
    storyRoutes.map((route) => route.storyFor(href)).find(Boolean);
