// Runs the year replay against the built page.
// The replay fails unless it ends by printing [].
const { spawnSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const page = path.resolve(__dirname, "..", "dist", "index.html");
const timeout = 150000;

function run(script) {
  const r = spawnSync(process.execPath, [script, page], {
    cwd: path.dirname(script),
    encoding: "utf8",
    timeout,
  });
  return {
    out: (r.stdout || "") + (r.stderr || ""),
    status: r.status,
  };
}

if (!fs.existsSync(page)) {
  console.error(`No built page at ${page}; run the build first.`);
  process.exit(1);
}

const replay = run(path.join(__dirname, "replay", "r3.js"));
const last = replay.out.trim().split("\n").pop();
const replayOk = replay.status === 0 && last === "[]";
console.log(`${replayOk ? "ok  " : "FAIL"} year replay`);
if (!replayOk) console.log(`\n--- year replay\n${replay.out.slice(-3000)}`);
process.exit(replayOk ? 0 : 1);
