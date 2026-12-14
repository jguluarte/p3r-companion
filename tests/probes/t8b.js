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
  const tick = async (b, on = true) => {
    b.checked = on;
    b.dispatchEvent(new w.Event("change", { bubbles: true }));
  };
  const undone = () =>
    [...d.querySelectorAll("#list input[data-id]")].filter((b) => !b.checked);
  const day = d.getElementById("day-20090421");
  // ahead tick: a 4/21 item while 4/18 E is not done
  const ahead = day.querySelector(".slot input[data-id]");
  await tick(ahead);
  await sleep(2300);
  console.log(
    "ahead visible",
    vis(ahead.parentElement),
    "cls",
    ahead.parentElement.className,
    "dsum hidden",
    day.querySelector(".dsum").hidden,
  );
  // finish everything before 4/21
  for (const b of undone()) {
    if (b.closest(".day").id >= "day-20090421") break;
    await tick(b);
  }
  await sleep(2300);
  console.log(
    "after earlier done: ahead visible",
    vis(ahead.parentElement),
    "where",
    d.getElementById("where").textContent,
  );
  const slotA = ahead.closest(".slot");
  console.log(
    "slot",
    slotA.dataset.s,
    "sdone",
    slotA.classList.contains("sdone"),
    "dsum",
    day.querySelector(".dsum").hidden,
    day.querySelector(".dsum").textContent,
  );
  // sub boxes
  const st = day.querySelector(".pstep");
  console.log("pstep", st.textContent.replace(/\s+/g, " "));
  const subs = [...st.querySelectorAll("input[data-sub]")];
  console.log(
    "subs",
    subs.length,
    [...st.querySelectorAll(".tag")].map((t) => t.textContent),
  );
  for (const s of subs.slice(0, 3)) await tick(s);
  await sleep(100);
  const pb = st.querySelector("input[data-id]");
  console.log("3 of 4: parent", pb.checked);
  await tick(subs[3]);
  await sleep(100);
  console.log(
    "4 of 4: parent",
    pb.checked,
    "saved",
    w.localStorage.getItem("p3r-100-v1").includes('"' + pb.dataset.id + '"'),
  );
  await tick(pb, false);
  await sleep(100);
  console.log(
    "parent off: subs",
    subs.map((s) => s.checked),
  );
  await tick(pb, true);
  await sleep(100);
  console.log(
    "parent on: subs",
    subs.map((s) => s.checked),
  );
  const fuse = [...day.querySelectorAll(".pstep")][1];
  console.log(
    "fuse",
    fuse && fuse.textContent.replace(/\s+/g, " "),
    fuse && fuse.querySelectorAll("a.plk").length,
  );
  const tags = [
    ...d.querySelectorAll("#day-20090422 .tag, #day-20090423 .tag"),
  ].map((t) => t.textContent);
  console.log("tags", tags);
  const vr = [...d.querySelectorAll(".pstep")].map((x) =>
    x.textContent.replace(/\s+/g, " ").trim(),
  );
  console.log("all steps", vr);
  console.log(
    "errors",
    errs,
    "ticked word",
    /ticked/i.test(d.body.textContent),
  );
  process.exit(0);
})();
