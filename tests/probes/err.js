const { JSDOM, VirtualConsole } = require("jsdom");
const fs = require("fs");
const vc = new VirtualConsole();
vc.on("jsdomError", (e) =>
  console.log(
    "JSDOMERR",
    e.message,
    ((e.detail && e.detail.stack) || "").split("\n").slice(0, 3).join(" | "),
  ),
);
vc.on("error", (...a) => console.log("ERR", ...a));
const dom = new JSDOM(fs.readFileSync(process.argv[2], "utf8"), {
  runScripts: "dangerously",
  pretendToBeVisual: true,
  url: "https://x.test/",
  virtualConsole: vc,
  beforeParse(w) {
    w.Element.prototype.scrollIntoView = function () {};
  },
});
setTimeout(() => process.exit(0), 1500);
