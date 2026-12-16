const { JSDOM, VirtualConsole } = require("jsdom");
const fs = require("fs");
let html = fs.readFileSync(process.argv[2], "utf8");
const i = html.lastIndexOf("}\n</script>");
html = html.slice(0, i) + "window.__ev=s=>eval(s);\n" + html.slice(i);
if (process.env.FIX) {
  const a =
    "for(const y of ings){const o=mine(y);if(o&&o.held&&!o.reg)spent.add(y.n)}";
  if (!html.includes(a)) throw 1;
  html = html.replace(
    a,
    "for(const y of ings)spent.add(y.n);if(x.b.p.n!==x.b0.p.n){names.delete(x.b0.p.n);names.add(x.b.p.n)}",
  );
  const k = "keep=new Set([...ROUTE.keys()].filter(n=>routeHas(n,ix0)))";
  if (!html.includes(k)) throw 2;
  html = html.replace(
    k,
    "keep=new Set([...ROUTE.keys()].filter(n=>routeHas(n,ix0)||" +
      "(ROUTE.get(n)||[]).some(e=>e.kind==='used'&&e.ix>=ix0&&!stepDone(e.it,e.j))))",
  );
}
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
module.exports = { mk, sleep, errs };
