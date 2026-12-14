const { JSDOM } = require("jsdom");
const fs = require("fs");
const html = fs.readFileSync(process.argv[2], "utf8");
const { VirtualConsole } = require("jsdom");
const vc = new VirtualConsole();
vc.on("jsdomError", (e) => console.log("JSDOMERR", e.message));
const dom = new JSDOM(html, {
  runScripts: "dangerously",
  url: "https://x.test/",
  pretendToBeVisual: true,
  virtualConsole: vc,
  beforeParse(w) {
    w.Element.prototype.scrollIntoView = function () {};
    w.scrollTo = () => {};
  },
});
const w = dom.window;
w.Element.prototype.scrollIntoView = function () {};
w.scrollTo = () => {};
const errs = [];
w.addEventListener("error", (e) => errs.push(e.message));
setTimeout(() => {
  const d = w.document;
  console.log("errors", errs);
  console.log(
    "where",
    d.getElementById("where").textContent,
    "lvl",
    d.getElementById("lvl").value,
  );
  console.log("upnext", d.getElementById("upnext").textContent.slice(0, 400));
  console.log(
    "carries",
    d.querySelectorAll(".carry").length,
    "unlock chips",
    [...d.querySelectorAll("#list .chip")]
      .filter((a) => a.textContent.startsWith("Unlocks"))
      .map((a) => a.closest(".day").id + ":" + a.textContent),
  );
  const cats = {};
  d.querySelectorAll("#list label.it").forEach((l) => {
    const t = l.querySelector(".tag");
    const k = t ? t.textContent : "(none)";
    cats[k] = (cats[k] || 0) + 1;
  });
  console.log(cats);
  const misc = [...d.querySelectorAll("#list label.it")]
    .filter((l) => !l.querySelector(".tag"))
    .map((l) => l.querySelector(".tx").textContent);
  console.log("MISC", misc.slice(0, 80));
  console.log("unlock rows", d.getElementById("unlocks").children.length);
  console.log(
    d
      .getElementById("arc-strength")
      .textContent.replace(/\s+/g, " ")
      .slice(0, 500),
  );
}, 300);
