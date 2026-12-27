const path = require("node:path");
const { createHash } = require("node:crypto");
const { devices, defineConfig } = require("@playwright/test");

const checkout = path.resolve(__dirname, "..");
const port = portOf(checkout);

module.exports = defineConfig({
    testDir: "../src/test",
    outputDir: "../dist/test-results",
    fullyParallel: true,
    use: { ...devices["iPad Pro 11"], baseURL: `http://127.0.0.1:${port}` },

    webServer: {
        command: `python3 -m http.server ${port} --bind 127.0.0.1`,
        cwd: "../dist",
        port,
        stderr: "ignore",
    },
});

function portOf(checkout) {
    const hash = createHash("sha256").update(checkout).digest();

    return 10000 + (hash.readUInt16BE() % 20000);
}
