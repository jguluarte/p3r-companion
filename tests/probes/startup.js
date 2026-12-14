// Start-up: a device holding storage from the live-sync version opens with a
// schedule save in his account and no Playthrough there. The bar leaves
// "Loading…" and finished slots fold.
const { JSDOM, VirtualConsole } = require("jsdom");
const fs = require("fs");
const assert = require("assert");

const html = fs.readFileSync(process.argv[2], "utf8");
const errs = [];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// his account: one JSON document per path, read and written whole
function account() {
  const docs = {};
  const copy = (v) => JSON.parse(JSON.stringify(v));
  return {
    docs,
    doc: (path) => ({
      get: async () => ({
        exists: path in docs,
        data: () => copy(docs[path]),
        metadata: {},
      }),
      set: async (v) => {
        docs[path] = copy(v);
      },
    }),
  };
}

function device(acct, stored = {}) {
  const vc = new VirtualConsole();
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
      for (const k in stored) w.localStorage.setItem(k, stored[k]);
      w.claude = {
        use: async (k) => (k === "db" ? acct : { id: async () => "u1" }),
      };
    },
  });
  return dom.window;
}

const S = "data/users/u1/p3r100";
const slotOf = (w, id) =>
  w.document.querySelector(`input[data-id="${id}"]`).closest(".slot");

(async () => {
  const blank = device(account());
  const ids = [...blank.document.querySelectorAll("input[data-id]")].map(
    (b) => b.dataset.id,
  );
  blank.close();

  const done = ids.slice(0, 12);
  const t = 1765000000000;
  const acct = account();
  acct.docs[S] = { done: done.join(","), t };
  const w = device(acct, {
    "p3r-100-v1": JSON.stringify({ done, t }),
    "p3r-100-base": JSON.stringify({ done, t }),
    "p3r-pt-v1": JSON.stringify({ t: 0 }),
    "p3r-pt-base": JSON.stringify({ t: 0 }),
  });
  await sleep(1000);

  assert.deepEqual(errs, [], "the page starts without an error");
  const where = w.document.getElementById("where").textContent;
  assert.notEqual(where, "Loading…", "the bar shows where he is");
  const slot = slotOf(w, done[0]);
  assert.ok(slot.classList.contains("sdone"), "a finished slot folds");
  process.exit(0);
})().catch((e) => {
  console.log("FAILED", e.message);
  process.exit(1);
});
