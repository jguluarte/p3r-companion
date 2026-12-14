// Runs build/fusion.js outside the page with stubs, and exposes its fusion functions for tests.
const fs = require("fs"),
  vm = require("vm");
module.exports = function (opts = {}) {
  const comp = fs.readFileSync(
    require("path").join(__dirname, "../../dist/compendium.json"),
    "utf8",
  );
  const pre = `const ARC_ORDER=${JSON.stringify(JSON.parse(comp).arcana)};
const ARC={};ARC_ORDER.forEach(n=>ARC[n]={c:"x",slug:n});
const esc=s=>String(s);const order=[];const GATES={};const addUnl=()=>{};
const atK=()=>20090420;const curLvl=()=>${opts.L || 99};
const gateOpen=g=>true;const gateK=g=>0;const gateMd=g=>"";const md=d=>"";const state={done:new Set()};const syncEl={};
const localStorage={getItem:()=>${JSON.stringify(JSON.stringify(opts.pt || { opts: { ignore: true } }))},setItem(){}};
const document={getElementById:id=>({textContent:${JSON.stringify(comp)}})};`;
  const post = `;({fuse,table,recipesOf,buildPlans,canInherit,CP,COMP,lockOf,PT,refreshLocks,estCost})`;
  return vm.runInNewContext(
    pre +
      fs.readFileSync(
        require("path").join(__dirname, "../../src/fusion.js"),
        "utf8",
      ) +
      post,
    { console },
  );
};
