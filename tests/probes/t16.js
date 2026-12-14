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
const ch = (w, b, v) => {
  b.checked = v;
  b.dispatchEvent(new w.Event("change", { bubbles: true }));
};
(async () => {
  let dom = mk(),
    w = dom.window,
    d = w.document;
  await sleep(500);
  // 1. whole Fuse line checks the twin Omoikane on the Have card
  const lines = [...d.querySelectorAll("input[data-id]")].filter((b) =>
    b.dataset.id.startsWith("4-21-DH"),
  );
  const subs = [...d.querySelectorAll("input[data-sub]")].filter((b) =>
    b.dataset.sub.startsWith("4-21-DH"),
  );
  const fuseLine = lines.find((b) => /Fuse/.test(b.parentElement.textContent));
  ch(w, fuseLine, true);
  await sleep(50);
  const om = subs.filter((b) =>
    /^Omoikane/.test(b.parentElement.querySelector(".t").textContent.trim()),
  );
  console.log("twin via line", om.map((b) => b.checked).join(","));
  // 2. reach level raises a lower typed level
  const lv = d.getElementById("lvl");
  lv.value = "6";
  lv.dispatchEvent(new w.Event("change"));
  await sleep(50);
  const reach = [...d.querySelectorAll("input[data-id]")].find((b) =>
    /Reach level 12/.test(b.parentElement.textContent),
  );
  ch(w, reach, true);
  await sleep(2400);
  console.log("lvl box", lv.value, "curLvl", w.eval ? "" : "");
  // 3. Dark Hour box wording
  const pr = [...d.querySelectorAll(".prep")]
    .filter((e) => !e.hidden)
    .slice(0, 2)
    .map((e) => e.textContent);
  console.log("prep", pr.join(" || ").slice(0, 700));
  // 4. skill card accepted
  w.location.hash = "#p/nekomata";
  await sleep(80);
  {
    const a = d.querySelector("[data-addreg]");
    if (a) a.click();
    await sleep(50);
  }
  const sk = d.querySelector('[data-sk="3"]');
  sk.value = "Zio";
  sk.dispatchEvent(new w.Event("change", { bubbles: true }));
  await sleep(30);
  console.log(
    "skill card",
    d.querySelector("[data-ownmsg]").textContent,
    JSON.stringify(PT(w).own["Nekomata"]),
  );
  // 5. level typed on Persona page reaches schedule after leaving
  const lvl = d.querySelector("[data-own=lvl]");
  lvl.value = "14";
  lvl.dispatchEvent(new w.Event("change", { bubbles: true }));
  await sleep(30);
  w.location.hash = "#schedule";
  await sleep(80);
  console.log("dirty cleared", w.eval("OWN_DIRTY"));
  // 6. registered target line in builder
  w.location.hash = "#p/nekomata";
  await sleep(80);
  d.querySelector("[data-plan]").click();
  w.location.hash = "#fuse";
  await sleep(100);
  console.log(
    "builder",
    (d.getElementById("bout").textContent || "").slice(0, 160),
  );
  // 7. setDot on direct open at Guide
  const d2 = mk(null, null);
  await sleep(10);
  console.log("errors", errs);
  // 8. reload restores CLEARED
  dom = mk(
    null,
    JSON.stringify({
      v: 1,
      t: 5000,
      own: { Pixie: { held: true, reg: true } },
      opts: {},
    }),
  );
  w = dom.window;
  d = w.document;
  await sleep(400);
  const haveLine = [...d.querySelectorAll("input[data-id]")]
    .filter((b) => b.dataset.id.startsWith("4-21-DH"))
    .find((b) => /Have/.test(b.parentElement.textContent));
  console.log("pt keys", Object.keys(PT(w)).join(","));
  process.exit(0);
})();
