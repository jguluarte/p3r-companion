import path from "path";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export const aliases = {
    "@js": path.resolve(root, "src/js"),
    "@components": path.resolve(root, "src/components"),
    "@data": path.resolve(root, "src/data"),
    "@dist": path.resolve(root, "dist"),
    "@constants": path.resolve(root, "src/js/constants.js"),
    "@viewport": path.resolve(root, ".config/storybook/viewport.js"),
};
