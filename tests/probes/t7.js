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
  await set("#persona [data-own=lvl]", "12");
  await set("#persona [data-own=lvl]", "200");
  console.log(
    "lvl after bad:",
    d.querySelector("#persona [data-own=lvl]").value,
    JSON.parse(w.localStorage.getItem("p3r-pt-v1")).own.Pixie,
  );
  await set("#persona [data-own=cost]", "0");
  console.log(
    "cost0",
    JSON.parse(w.localStorage.getItem("p3r-pt-v1")).own.Pixie,
  );
  await set('#persona [data-sk="0"]', "Dia");
  await set('#persona [data-sk="0"]', "Zzz");
  console.log("sk after bad:", d.querySelector('#persona [data-sk="0"]').value);
  console.log(
    "pill",
    d.querySelector("#persona .phh .pill").getAttribute("href"),
  );
  await go("#p/mothman");
  console.log("phh", d.querySelector("#persona .phh").textContent);
  await go("#fuse");
  await set("#ca", "Pixxie");
  await set("#cb", "Nope");
  console.log(
    "abmsg",
    d.getElementById("abmsg").textContent,
    "| hidden",
    d.getElementById("abmsg").hidden,
  );
  await set("#cm", "Thanatos");
  console.log("make", d.getElementById("mout").textContent.slice(0, 300));
  await set("#ca", "Pixie");
  await set("#cb", "Mothman");
  console.log("cout", d.getElementById("cout").textContent.slice(0, 300));
  console.log(
    "plan btn",
    [...d.querySelectorAll("[data-settarget]")]
      .slice(0, 2)
      .map((b) => b.getAttribute("aria-label")),
  );
  process.exit(0);
})();
