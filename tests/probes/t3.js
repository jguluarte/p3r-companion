const { JSDOM, VirtualConsole } = require("jsdom");
const fs = require("fs");
const html = fs.readFileSync(process.argv[2], "utf8");
const vc = new VirtualConsole();
vc.on("jsdomError", (e) =>
  console.log(
    "JSDOMERR",
    e.message,
    e.stack && e.stack.split("\n").slice(0, 3).join("|"),
  ),
);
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
(async () => {
  await sleep(300);
  console.log("where", txt("where"));
  console.log(
    "unlock chips",
    [...d.querySelectorAll("#list .chip")]
      .filter((a) => a.textContent.startsWith("Unlocks"))
      .map(
        (a) =>
          a.closest(".day").id +
          ":" +
          a.textContent +
          ":" +
          a.getAttribute("href"),
      )
      .join(" | "),
  );
  await go("#personas");
  console.log(
    "personas rows",
    d.querySelectorAll("#prows tr").length,
    txt("phid"),
  );
  console.log(
    d.querySelector("#prows").textContent.replace(/\s+/g, " ").slice(0, 300),
  );
  await go("#p/jack-frost");
  console.log(txt("persona").slice(0, 2500));
  await go("#p/mothman");
  console.log(txt("persona").slice(0, 600));
  await go("#arcana");
  console.log(
    d
      .getElementById("arc-hermit")
      .textContent.replace(/\s+/g, " ")
      .slice(0, 400),
  );
  await go("#fuse");
  console.log(txt("fuse").slice(0, 800));
})();
