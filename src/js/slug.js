export const slugify = (name) => name.replaceAll(" ", "-");

export function findBySlug(entries, name) {
    const slug = slugify(name);

    return [...entries.values()].find((entry) => slugify(entry.name) === slug);
}
