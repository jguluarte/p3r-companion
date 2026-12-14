const { JSDOM, VirtualConsole } = require("jsdom");
const fs = require("fs");
const vc = new VirtualConsole();
vc.on("jsdomError", (e) => console.log("JSDOMERR", e.message));
const dom = new JSDOM(fs.readFileSync(process.argv[2], "utf8"), {
  runScripts: "dangerously",
  pretendToBeVisual: true,
  url: "https://x.test/",
  virtualConsole: vc,
  beforeParse(w) {
    w.Element.prototype.scrollIntoView = function () {};
    w.scrollTo = () => {};
  },
});
const w = dom.window;
setTimeout(() => {
  const d = w.document;
  const T = (id) =>
    d.getElementById(id).textContent.replace(/\s+/g, " ").trim();
  console.log(
    "WHERE",
    d.getElementById("where").innerHTML,
    "| jump:",
    T("jump"),
  );
  console.log("UPNEXT", T("upnext").slice(0, 300));
  console.log("PREPS", d.querySelectorAll(".prep").length);
  for (const k of ["20090421", "20090420", "20090428"]) {
    const e = d.querySelector(`.prep[data-k="${k}"]`);
    console.log(k, e ? (e.hidden ? "hidden" : e.textContent) : "none");
  }
  console.log("ARC Chariot", T("arc-chariot").slice(0, 500));
  console.log(
    "unlocks in",
    d.getElementById("unlocks").closest("section").id,
    d.getElementById("unlocks").children.length,
  );
  w.location.hash = "#unlock-dates";
  setTimeout(() => {
    console.log("route fusion visible", !d.getElementById("fusion").hidden);
    process.exit(0);
  }, 100);
}, 1500);
