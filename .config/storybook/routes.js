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
    new StoryRoute("/", "schedule-schedulepage--default"),
    new StoryRoute("/social", "social-socialpage--default"),
    new StoryRoute("/personas", "personas-personaspage--default"),
    new StoryRoute("/skills", "skills-skillspage--default"),
    new StoryRoute("/citations", "settings-citationspage--default"),

    new StoryRoute("/personas/[name]", "personas-personadetail--default"),
    new StoryRoute("/skills/[name]", "skills-skillpage--default"),
];

export const storyFor = (href) =>
    storyRoutes.map((route) => route.storyFor(href)).find(Boolean);
