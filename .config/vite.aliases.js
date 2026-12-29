import path from "path";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export const aliases = {
    "@js": path.resolve(root, "src/js"),
    "@css": path.resolve(root, "src/css"),
    "@components": path.resolve(root, "src/components"),
    "@data": path.resolve(root, "src/data"),
    "@routes": path.resolve(root, "src/routes"),
    "@dist": path.resolve(root, "dist"),
    "@hooks": path.resolve(root, "src/hooks.client.js"),
    "@constants": path.resolve(root, "src/js/constants.js"),
    "@viewport": path.resolve(root, ".config/storybook/viewport.js"),
};

export const testAliases = {
    ...aliases,
    "@data": path.resolve(root, "test-data"),
    "@dist": path.resolve(root, "test-dist"),
};
