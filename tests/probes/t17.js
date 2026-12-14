const { JSDOM, VirtualConsole } = require("jsdom");
const fs = require("fs");
const html = fs.readFileSync(process.argv[2], "utf8");
const vc = new VirtualConsole();
const errs = [];
vc.on("jsdomError", (e) => errs.push(e.message));
const mk = (ls = {}) =>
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
      for (const k in ls) w.localStorage.setItem(k, ls[k]);
    },
  });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ch = (w, b, v) => {
  b.checked = v;
  b.dispatchEvent(new w.Event("change", { bubbles: true }));
};
(async () => {
  let w = mk().window,
    d = w.document;
  await sleep(500);
  // check everything through 5/9
  const ids = [...d.querySelectorAll("input[data-id]")]
    .map((b) => b.dataset.id)
    .filter((id) => {
      const m = id.match(/^(\d+)-(\d+)-/);
      return m && +m[1] * 100 + +m[2] <= 509;
    });
  w.close();
  w = mk({ "p3r-100-v1": JSON.stringify({ done: ids, t: Date.now() }) }).window;
  d = w.document;
  await sleep(600);
  console.log(
    "box h4",
    [...d.querySelectorAll(".prep h4")].map((e) => e.textContent)[0],
  );
  console.log(
    "box note",
    d.querySelector(".prep .lead") &&
      d.querySelector(".prep .lead").textContent,
  );
  w.location.hash = "#arcana";
  await sleep(200);
  const dd = [...d.querySelectorAll("#cards dt")]
    .filter((e) => e.textContent === "Bring")
    .map((e) => e.nextElementSibling.textContent);
  console.log("arcana bring", dd.length, dd.slice(0, 3));
  w.location.hash = "#personas";
  await sleep(200);
  const q = d.getElementById("pq");
  q.value = "mazio";
  q.dispatchEvent(new w.Event("input"));
  await sleep(50);
  console.log(
    "skill search",
    [...d.querySelectorAll("#prows tr")]
      .map((r) => r.querySelector("td").textContent)
      .slice(0, 3),
  );
  w.location.hash = "#p/messiah";
  await sleep(200);
  console.log(
    "messiah card",
    [...d.querySelectorAll("section.card")]
      .filter((s) => /What it can become/.test(s.textContent))
      .map((s) => s.innerHTML.slice(0, 600)),
  );
  w.location.hash = "#p/slime";
  await sleep(200);
  const add = d.querySelector("[data-addreg]");
  if (add) {
    add.click();
    await sleep(50);
  }
  {
    const m = w.mine({ n: "Slime" });
    console.log("add sets", m && m.reg, m && m.held);
  }
  console.log("start over btn", d.getElementById("reset").textContent);
  console.log("errors", errs);
  process.exit(0);
})();
