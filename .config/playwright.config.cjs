const { devices, defineConfig } = require("@playwright/test");

const port = 8830;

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
