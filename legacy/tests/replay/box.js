const { mk, sleep, errs } = require("./replay.js");
(async () => {
  let dom = mk();
  await sleep(500);
  const ids = dom.window.__ev(
    "order.filter(it=>it.day.key<" + process.argv[2] + ").map(it=>it.id)",
  );
  dom = mk(JSON.stringify({ done: ids, t: 1 }));
  await sleep(600);
  const w = dom.window;
  console.log(
    w.__ev(
      `[...WINP].slice(0,2).map(([g,ps])=>g+': '+ps.map(x=>x.a+' '+` +
        `(x.b?x.b.p.n+' | '+howText(x.b,x):'none')).join('\\n   ')).join('\\n')`,
    ),
  );
  console.log(w.document.getElementById("upnext").textContent.slice(0, 600));
  console.log(errs);
  process.exit(0);
})();
