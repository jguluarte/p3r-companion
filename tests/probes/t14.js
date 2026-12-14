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
    w.scrollBy = () => {};
    w.CSS = { escape: (s) => s };
  },
});
const w = dom.window,
  d = w.document;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const go = async (h) => {
  w.location.hash = h;
  await sleep(80);
};
const key = (el, k) =>
  el.dispatchEvent(new w.KeyboardEvent("keydown", { key: k, bubbles: true }));
(async () => {
  await sleep(400);
  const sb = d.getElementById("setb"),
    sp = d.getElementById("setpanel");
  console.log(
    "sched: btn shown",
    !sb.hidden,
    "dot",
    !sb.querySelector(".dot").hidden,
  );
  sb.click();
  await sleep(20);
  console.log(
    "open",
    !sp.hidden,
    sb.getAttribute("aria-expanded"),
    "sections",
    [...sp.querySelectorAll(".sp-sec")]
      .filter((s) => !s.hidden)
      .map((s) => s.dataset.for)
      .join(),
    "focus",
    d.activeElement.id,
  );
  const sd = d.getElementById("showdone");
  sd.checked = true;
  sd.dispatchEvent(new w.Event("change", { bubbles: true }));
  console.log(
    "show finished -> body.hide",
    d.body.classList.contains("hide"),
    "dot",
    !sb.querySelector(".dot").hidden,
  );
  key(d.activeElement, "Escape");
  await sleep(10);
  console.log("esc closes", sp.hidden, "focus back", d.activeElement === sb);
  await go("#fusion");
  console.log("guide: btn hidden", sb.hidden);
  await go("#personas");
  sb.click();
  await sleep(20);
  console.log(
    "personas sections",
    [...sp.querySelectorAll(".sp-sec")]
      .filter((s) => !s.hidden)
      .map((s) => s.dataset.for)
      .join(),
    "has date",
    !!sp.querySelector("[data-pt=date]"),
    "packs",
    sp.querySelectorAll("[data-pack]").length,
  );
  const lk = sp.querySelector("[data-opt=locked]");
  lk.checked = true;
  lk.dispatchEvent(new w.Event("change", { bubbles: true }));
  await sleep(20);
  console.log(
    "after toggle: still open",
    !sp.hidden,
    "focus kept",
    d.activeElement && d.activeElement.dataset.opt,
    "dot",
    !sb.querySelector(".dot").hidden,
    "line",
    d.querySelector("#personas .ptline").textContent,
  );
  d.body.dispatchEvent(new w.Event("pointerdown", { bubbles: true }));
  console.log("outside closes", sp.hidden);
  // type-ahead
  await go("#fuse");
  const bt = d.getElementById("bt");
  bt.focus();
  bt.value = "takemika";
  bt.dispatchEvent(new w.Event("input", { bubbles: true }));
  const acl = d.getElementById("acl");
  console.log(
    "ac open",
    !acl.hidden,
    bt.getAttribute("role"),
    bt.getAttribute("aria-expanded"),
    [...acl.children].map((li) => li.textContent).join(" | "),
  );
  bt.value = "jack";
  bt.dispatchEvent(new w.Event("input", { bubbles: true }));
  console.log(
    "jack",
    [...acl.children].map((li) => li.querySelector("b").textContent).join(", "),
  );
  key(bt, "ArrowDown");
  key(bt, "ArrowDown");
  console.log("active", bt.getAttribute("aria-activedescendant"));
  key(bt, "Enter");
  await sleep(30);
  console.log(
    "picked",
    bt.value,
    "plan target",
    JSON.parse(w.localStorage.getItem("p3r-pt-v1")).plan.t,
    "closed",
    acl.hidden,
  );
  const bk = d.getElementById("bk");
  bk.focus();
  bk.value = "mabu";
  bk.dispatchEvent(new w.Event("input", { bubbles: true }));
  console.log(
    "skills",
    [...acl.children].map((li) => li.textContent).join(" | "),
  );
  acl.children[0].dispatchEvent(new w.Event("pointerdown", { bubbles: true }));
  acl.children[0].click();
  await sleep(30);
  console.log(
    "skill added",
    JSON.parse(w.localStorage.getItem("p3r-pt-v1")).plan.sk.join(),
  );
  // my copy
  await go("#p/pixie");
  const add = d.querySelector("[data-addreg]");
  console.log("add btn", add && add.textContent);
  add.click();
  await sleep(30);
  console.log(
    "after add header",
    d.querySelector(".phh [data-gomy]").textContent,
    "mycopy 2nd card",
    d.querySelectorAll(".pgrid > section")[1].id,
    "focus",
    d.activeElement.dataset.own,
  );
  const lv = d.querySelector("#mycopy [data-own=lvl]");
  lv.value = "9";
  lv.dispatchEvent(new w.Event("change", { bubbles: true }));
  await sleep(20);
  console.log(
    "saved msg",
    d.querySelector("#mycopy [data-ownmsg]").textContent,
  );
  const s0 = d.querySelector('#mycopy [data-sk="0"]');
  console.log("skill box ac", s0.dataset.ac);
  console.log("errors", errs);
  process.exit(0);
})();
