const { JSDOM, VirtualConsole } = require("jsdom");
const fs = require("fs");
const html = fs.readFileSync(process.argv[2], "utf8");
const vc = new VirtualConsole();
const errs = [];
vc.on("jsdomError", (e) => errs.push(e.message));
const dom = new JSDOM(html, {
  runScripts: "dangerously",
  url: "https://x.test/",
  pretendToBeVisual: true,
  virtualConsole: vc,
  beforeParse(w) {
    w.Element.prototype.scrollIntoView = function () {};
    w.scrollTo = () => {};
    w.CSS = { escape: (s) => s };
  },
});
const w = dom.window;
const d = w.document;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ch = async (b, v) => {
  b.checked = v;
  b.dispatchEvent(new w.Event("change", { bubbles: true }));
  await sleep(5);
};
(async () => {
  await sleep(400);
  const day = d.getElementById("day-20090421");
  const dh = day.querySelector('.slot[data-s="DH"]');
  for (const b of d.querySelectorAll("input[data-id]")) {
    if (dh.contains(b)) break;
    if (!b.checked) await ch(b, true);
  }
  const first = dh.querySelector("input[data-id]");
  await ch(first, true);
  await sleep(2300);
  const s = day.querySelector(".dsum");
  console.log(
    "dsum hidden",
    s.hidden,
    "|",
    s.textContent,
    "| first visible?",
    w.getComputedStyle(first.closest("label")).display,
  );
  s.click();
  await sleep(50);
  console.log(
    "after open",
    s.textContent,
    w.getComputedStyle(first.closest("label")).display,
  );
  // unlocks table
  console.log(
    "unl rows",
    d.querySelectorAll("#unlocks tr").length,
    d.getElementById("unlshow") && d.getElementById("unlshow").textContent,
  );
  console.log("title", d.title);
  w.location.hash = "#arcana";
  await sleep(80);
  console.log("title", d.title, "focus", d.activeElement.tagName);
  console.log("errors", errs);
  process.exit(0);
})();
