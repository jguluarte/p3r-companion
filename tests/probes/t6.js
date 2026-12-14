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
    w.CSS = { escape: (s) => s };
  },
});
const w = dom.window;
const d = w.document;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const go = async (h) => {
  w.location.hash = h;
  await sleep(60);
};
const txt = (id) => d.getElementById(id).textContent.replace(/\s+/g, " ");
const set = async (sel, v) => {
  const e = d.querySelector(sel);
  if (e.type === "checkbox") e.checked = v;
  else e.value = v;
  e.dispatchEvent(new w.Event("change", { bubbles: true }));
  await sleep(30);
};
(async () => {
  await sleep(300);
  await go("#p/pixie");
  await set("#persona [data-own=reg]", true);
  await set('#persona [data-sk="0"]', "Dia");
  await set('#persona [data-sk="1"]', "Zio");
  await set("#persona [data-own=cost]", "2500");
  console.log("own", w.localStorage.getItem("p3r-pt-v1"));
  await go("#p/omoikane");
  await set("#persona [data-own=held]", true);
  await go("#fuse");
  await set("#bt", "Jack Frost");
  await set("#bk", "Dia");
  await set("#bk", "Mazio");
  await set("#bk", "Agi");
  console.log(txt("bout").slice(0, 1800));
  await set("#ca", "Pixie");
  await set("#cb", "Omoikane");
  console.log("CALC", txt("cout"));
  await set("#cm", "Valkyrie");
  console.log("MAKE", txt("mout").slice(0, 400));
  await set("#bt", "");
  await set("#bt", "");
  await go("#personas");
  d.getElementById("setb").click();
  await sleep(30);
  await set("[data-opt=locked]", true);
  console.log(
    "rows locked",
    d.querySelectorAll("#prows tr").length,
    txt("phid"),
  );
  await set("[data-pack=p5r-1]", true);
  await set('[data-req="24"]', true);
  await go("#p/king-frost");
  console.log(txt("persona").slice(0, 200));
  await go("#p/arsene");
  console.log(txt("persona").slice(0, 500));
  await go("#p/zorro");
  console.log(txt("persona").slice(0, 300));
  await go("#fuse");
  d.getElementById("setb").click();
  await sleep(30);
  await set("[data-opt=ignore]", true);
  await set("#bt", "Messiah");
  console.log("MESSIAH", txt("bout").slice(0, 800));
  await go("#personas");
  d.getElementById("setb").click();
  await sleep(30);
  await set("[data-pt=month]", "12");
  await set("[data-pt=day]", "31");
  console.log("dateK", JSON.parse(w.localStorage.getItem("p3r-pt-v1")).dateK);
  console.log(txt("pset"));
  await go("#p/susano-o");
  console.log(txt("persona").slice(0, 300));
})();
