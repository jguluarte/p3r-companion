const path = require("node:path");
const { createHash } = require("node:crypto");
const { spawnSync } = require("node:child_process");
const { devices, defineConfig } = require("@playwright/test");

const checkout = path.resolve(__dirname, "..");
process.env.PAGE_PORT ??= String(findPortFor(checkout));
const port = Number(process.env.PAGE_PORT);
const folder = path.resolve(checkout, process.env.PAGE_FOLDER);

module.exports = defineConfig({
    testDir: "../src/test",
    outputDir: path.join(folder, "test-results"),
    fullyParallel: true,
    use: { ...devices["iPad Pro 11"], baseURL: `http://127.0.0.1:${port}` },

    webServer: {
        command: `python3 -m http.server ${port} --bind 127.0.0.1`,
        cwd: folder,
        port,
        stderr: "ignore",
    },
});

function findPortFor(checkout) {
    const ports = [1, 2, 3, 4, 5].map((attempt) =>
        suggestPort(checkout, attempt),
    );
    const port = ports.find(isFree);

    if (port === undefined) {
        throw new Error(`${checkout}: ports ${ports.join(", ")} are all taken`);
    }

    return port;
}

function suggestPort(checkout, attempt) {
    const hash = createHash("sha256").update(`${checkout}#${attempt}`).digest();

    return 10000 + (hash.readUInt16BE() % 20000);
}

function isFree(port) {
    const bind = `import socket; socket.create_server(('127.0.0.1', ${port}))`;
    const { status } = spawnSync("python3", ["-c", bind]);

    return status === 0;
}
