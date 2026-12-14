const { JSDOM } = require("jsdom");
const fs = require("fs");
const html = fs.readFileSync(process.argv[2], "utf8");
const errs = [];
const dom = new JSDOM(html, {
  runScripts: "dangerously",
  pretendToBeVisual: true,
  url: "https://x.test/",
  beforeParse(w) {
    w.Element.prototype.scrollIntoView = function () {};
    w.scrollTo = () => {};
    w.console.error = (...a) => errs.push(a.join(" "));
    w.addEventListener("error", (e) => errs.push(e.message));
  },
});
setTimeout(() => {
  const d = dom.window.document;
  const day = d.getElementById("day-20090421");
  const dh = day.querySelector(".dh");
  console.log(
    "dsum in header:",
    !!dh.querySelector(".dsum"),
    "children:",
    [...dh.children].map((c) => c.className),
  );
  const b = d.querySelector("input[data-id]");
  const id = b.dataset.id;
  const it = [...day.querySelectorAll("label.it")];
  const last = it.find((l) => /Have these/.test(l.textContent));
  console.log(
    "Have item tag:",
    last.querySelector(".tag") && last.querySelector(".tag").textContent,
  );
  // tick first afternoon item to make dsum appear
  const box = day.querySelector(".slot input[data-id]");
  box.checked = true;
  box.dispatchEvent(new dom.window.Event("change", { bubbles: true }));
  setTimeout(() => {
    const s = day.querySelector(".dsum");
    console.log(
      "dsum",
      s.hidden,
      s.textContent,
      s.getAttribute("aria-expanded"),
    );
    s.click();
    console.log("after open", s.textContent, s.getAttribute("aria-expanded"));
    console.log("errors", errs);
    process.exit(0);
  }, 2300);
}, 1500);
