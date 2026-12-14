// Runs every probe against the built page, then the year replay.
// A probe fails when it exits non-zero, times out, or reports page errors.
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
    timedOut: r.error && r.error.code === "ETIMEDOUT",
  };
}

// A line like "errors [ 'x' ]" or "ERR [ 'x' ]" means the page logged errors.
const pageErrors = /(^|\s)(errors|ERR) \[\s*[^\]\s]/m;

if (!fs.existsSync(page)) {
  console.error(`No built page at ${page}; run the build first.`);
  process.exit(1);
}

const failures = [];
const probes = path.join(__dirname, "probes");
for (const name of fs
  .readdirSync(probes)
  .filter((f) => f.endsWith(".js"))
  .sort()) {
  const r = run(path.join(probes, name));
  const why = r.timedOut
    ? "timed out"
    : r.status !== 0
      ? `exited ${r.status}`
      : pageErrors.test(r.out)
        ? "page errors"
        : "";
  console.log(`${why ? "FAIL" : "ok  "} ${name}${why ? `: ${why}` : ""}`);
  if (why) failures.push({ name, out: r.out });
}

const replay = run(path.join(__dirname, "replay", "r3.js"));
const last = replay.out.trim().split("\n").pop();
const replayOk = replay.status === 0 && last === "[]";
console.log(`${replayOk ? "ok  " : "FAIL"} year replay`);
if (!replayOk) failures.push({ name: "year replay", out: replay.out });

for (const f of failures) console.log(`\n--- ${f.name}\n${f.out.slice(-3000)}`);
process.exit(failures.length ? 1 : 0);
