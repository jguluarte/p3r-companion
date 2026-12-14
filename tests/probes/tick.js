const { JSDOM, VirtualConsole } = require("jsdom");
const fs = require("fs");
const html = fs.readFileSync(process.argv[2], "utf8");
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
const w = dom.window,
  d = w.document;
const errs = [];
w.addEventListener("error", (e) => errs.push(e.message));
const vis = (el) => {
  for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
    if (w.getComputedStyle(e).display === "none" || e.hidden) return false;
  }
  return true;
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  await sleep(300);
  const dayEl = [...d.querySelectorAll("#list .day")].find(
    (x) =>
      [...x.querySelectorAll("input[data-id]")].filter((b) => !b.checked)
        .length >= 4,
  );
  const boxes = [...dayEl.querySelectorAll("input[data-id]")].filter(
    (b) => !b.checked,
  );
  console.log("day", dayEl.id, boxes.length);
  const b = boxes[0],
    lab = b.parentElement;
  const where0 = d.getElementById("where").textContent;
  b.checked = true;
  b.dispatchEvent(new w.Event("change", { bubbles: true }));
  console.log(
    "t0 cls",
    lab.className,
    "visible",
    vis(lab),
    "saved",
    JSON.parse(w.localStorage.getItem("p3r-100-v1") || "{}").done?.includes?.(
      b.dataset.id,
    ) ?? w.localStorage.getItem("p3r-100-v1")?.includes(b.dataset.id),
  );
  await sleep(1500);
  console.log("t1.5 cls", lab.className, "visible", vis(lab));
  await sleep(700);
  console.log(
    "t2.2 cls",
    lab.className,
    "visible",
    vis(lab),
    "where changed",
    where0 !== d.getElementById("where").textContent,
  );
  const day = lab.closest(".day");
  const sum = day.querySelector(".dsum");
  console.log("dsum", sum.hidden, sum.textContent);
  // cancel case
  const b2 = boxes[1],
    l2 = b2.parentElement;
  b2.checked = true;
  b2.dispatchEvent(new w.Event("change", { bubbles: true }));
  await sleep(800);
  b2.checked = false;
  b2.dispatchEvent(new w.Event("change", { bubbles: true }));
  await sleep(1600);
  console.log(
    "cancel cls",
    JSON.stringify(l2.className),
    "visible",
    vis(l2),
    "done?",
    w.localStorage.getItem("p3r-100-v1").includes(b2.dataset.id),
  );
  sum.click();
  await sleep(50);
  console.log("open: ticked visible", vis(lab), sum.textContent);
  console.log("toast el", !!d.getElementById("toast"), "errors", errs);
  process.exit(0);
})();
