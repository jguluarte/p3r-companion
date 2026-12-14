// Saving: load on open, save on change, and the "saved on another device" bar.
// Two devices share a fake account; each runs the built page in jsdom.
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

const S = "data/users/u1/p3r100",
  P = "data/users/u1/p3rpt";
const box = (w, id) => w.document.querySelector(`input[data-id="${id}"]`);
function check(w, id, on) {
  const b = box(w, id);
  b.checked = on;
  b.dispatchEvent(new w.Event("change", { bubbles: true }));
}
const barShown = (w) => !w.document.getElementById("stale").hidden;

(async () => {
  const acct = account();
  const a = device(acct);
  await sleep(800);
  const ids = [...a.document.querySelectorAll("input[data-id]")].map(
    (b) => b.dataset.id,
  );
  const [x, y, z] = [ids[5], ids[6], ids[7]];

  // a change is saved to his account a moment later
  check(a, x, true);
  await sleep(3200);
  assert.ok(acct.docs[S], "schedule saved to the account");
  assert.ok(acct.docs[S].done.split(",").includes(x), "checkoff sent");

  // a second device opens and takes the account copy
  const b = device(acct);
  await sleep(1000);
  assert.ok(box(b, x).checked, "second device loads the checkoff");

  // the second device saves; the first finds out when it comes back
  check(b, y, true);
  await sleep(3200);
  assert.ok(acct.docs[S].done.split(",").includes(y), "second device saved");
  a.dispatchEvent(new a.Event("focus"));
  await sleep(300);
  assert.ok(barShown(a), "bar shows on the first device");

  // a change on the out-of-date page doesn't overwrite the newer copy
  check(a, z, true);
  await sleep(1500);
  const done = acct.docs[S].done.split(",");
  assert.ok(done.includes(y) && !done.includes(z), "newer copy kept");

  // refresh takes the newer copy and saving carries on
  a.document.getElementById("restale").click();
  await sleep(500);
  assert.ok(!barShown(a), "bar gone after refresh");
  assert.ok(box(a, y).checked && !box(a, z).checked, "refresh loaded it");
  check(a, z, true);
  await sleep(1500);
  assert.ok(acct.docs[S].done.split(",").includes(z), "saving resumed");

  // a playthrough change goes to its own document
  a.location.hash = "#personas";
  await sleep(200);
  a.document.getElementById("setb").click();
  const opt = a.document.querySelector('#setpanel input[data-opt="locked"]');
  opt.checked = true;
  opt.dispatchEvent(new a.Event("change", { bubbles: true }));
  await sleep(1500);
  assert.ok(JSON.parse(acct.docs[P].json).opts.locked, "playthrough saved");

  // saves from before this change carry over: the last agreed stamps
  // become the seen stamps, so nothing is taken or sent on open
  const acct2 = account();
  acct2.docs[S] = { done: x, t: 100 };
  acct2.docs[P] = { json: JSON.stringify({ t: 200 }), t: 200 };
  const old = device(acct2, {
    "p3r-100-v1": JSON.stringify({ done: [x, y], t: 150 }),
    "p3r-100-base": JSON.stringify({ done: [x], t: 100 }),
    "p3r-pt-v1": JSON.stringify({ t: 200 }),
    "p3r-pt-base": JSON.stringify({ t: 200 }),
  });
  await sleep(1500);
  assert.ok(
    acct2.docs[S].done.split(",").includes(y),
    "changes made here while away are sent on open",
  );
  assert.ok(box(old, y).checked, "and kept on this device");
  assert.equal(acct2.docs[P].t, 200, "unchanged playthrough not resent");

  console.log("errors", errs);
  process.exit(0);
})().catch((e) => {
  console.log("FAILED", e.message);
  process.exit(1);
});
