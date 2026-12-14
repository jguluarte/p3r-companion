const { JSDOM, VirtualConsole } = require("jsdom");
const fs = require("fs");
const html = fs.readFileSync(process.argv[2], "utf8");
const vc = new VirtualConsole();
const errs = [];
vc.on("jsdomError", (e) => errs.push(e.message));
const mk = (st, pt) =>
  new JSDOM(html, {
    runScripts: "dangerously",
    url: "https://x.test/",
    pretendToBeVisual: true,
    virtualConsole: vc,
    beforeParse(w) {
      w.Element.prototype.scrollIntoView = function () {};
      w.scrollTo = () => {};
      w.scrollBy = () => {};
      w.CSS = { escape: (s) => s };
      if (st) w.localStorage.setItem("p3r-100-v1", st);
      if (pt) w.localStorage.setItem("p3r-pt-v1", pt);
    },
  });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const PT = (w) => JSON.parse(w.localStorage.getItem("p3r-pt-v1") || "{}");
(async () => {
  // 1. trim on load writes locally but keeps the old time
  let dom = mk(
      null,
      JSON.stringify({
        v: 1,
        t: 5000,
        own: { Orpheus: { held: true } },
        opts: {},
      }),
    ),
    w = dom.window,
    d = w.document;
  await sleep(500);
  console.log("trim keeps t", PT(w).t, JSON.stringify(PT(w).own));
  // 2. uncheck gives back a carried mark the fusion line used
  dom = mk(
    null,
    JSON.stringify({
      v: 1,
      t: 5000,
      own: { Silky: { held: true, reg: true }, Apsaras: { held: true } },
      opts: {},
    }),
  );
  w = dom.window;
  d = w.document;
  await sleep(500);
  const subs = [...d.querySelectorAll("input[data-sub]")].filter((b) =>
    b.dataset.sub.startsWith("4-21-DH"),
  );
  const jf = subs.find(
    (b) =>
      b.parentElement.textContent.includes("Jack Frost") &&
      b.parentElement.textContent.includes("from"),
  );
  jf.checked = true;
  jf.dispatchEvent(new w.Event("change", { bubbles: true }));
  await sleep(50);
  console.log(
    "after check",
    JSON.stringify(PT(w).own),
    "t bumped",
    PT(w).t > 5000,
  );
  jf.checked = false;
  jf.dispatchEvent(new w.Event("change", { bubbles: true }));
  await sleep(50);
  console.log("after uncheck", JSON.stringify(PT(w).own));
  // 3. twin: Omoikane on the fusion card checks the one on the "have" card
  const om = subs.filter((b) =>
    /^Omoikane/.test(b.parentElement.querySelector(".t").textContent.trim()),
  );
  console.log("omoikane boxes", om.length);
  om[1].checked = true;
  om[1].dispatchEvent(new w.Event("change", { bubbles: true }));
  await sleep(50);
  console.log("twin checked", om[0].checked, om[1].checked);
  // 4. type-ahead: Enter takes the first row
  w.location.hash = "#fuse";
  await sleep(80);
  const bt = d.getElementById("bt");
  bt.focus();
  bt.value = "pixi";
  bt.dispatchEvent(new w.Event("input", { bubbles: true }));
  await sleep(20);
  const acl = d.getElementById("acl");
  console.log(
    "acl open",
    !acl.hidden,
    "first selected",
    acl.children[0] && acl.children[0].getAttribute("aria-selected"),
  );
  bt.dispatchEvent(
    new w.KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
  );
  await sleep(50);
  console.log("target", PT(w).plan.t, "acl closed", acl.hidden);
  // 5. My copy: level below base and a skill it can't inherit
  w.location.hash = "#p/jack-frost";
  await sleep(80);
  {
    const a = d.querySelector("[data-addreg]");
    if (a) a.click();
    await sleep(50);
  }
  const lv = d.querySelector("[data-own=lvl]");
  lv.value = "3";
  lv.dispatchEvent(new w.Event("change", { bubbles: true }));
  await sleep(30);
  console.log(
    "lvl msg",
    d.querySelector("[data-ownmsg]").textContent,
    "stored",
    JSON.stringify(PT(w).own["Jack Frost"]),
  );
  const sk = d.querySelector('[data-sk="2"]');
  sk.value = "Agi";
  sk.dispatchEvent(new w.Event("change", { bubbles: true }));
  await sleep(30);
  console.log("sk msg", d.querySelector("[data-ownmsg]").textContent);
  const lv2 = d.querySelector("[data-own=lvl]");
  lv2.value = "12";
  lv2.dispatchEvent(new w.Event("change", { bubbles: true }));
  await sleep(30);
  console.log(
    "header",
    d.querySelector(".phh [data-gomy]").textContent,
    "ok class",
    d.querySelector("[data-ownmsg]").className,
  );
  // 6. lock line style and card order
  w.location.hash = "#p/mothman";
  await sleep(80);
  console.log(
    "lockwhy",
    !!d.querySelector(".ph .lockwhy"),
    "cards",
    [...d.querySelectorAll(".pgrid>section h3:first-child")]
      .map((h) => h.textContent)
      .join("|"),
  );
  // 7. arcana status line
  w.location.hash = "#arcana";
  await sleep(80);
  console.log("aset", d.getElementById("aset").textContent);
  console.log("errors", errs);
  process.exit(0);
})();
