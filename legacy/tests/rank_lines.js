const fs = require("node:fs");
const path = require("node:path");

const read = (...file) =>
  fs.readFileSync(path.resolve(__dirname, "..", ...file), "utf8");

const socialLinks = JSON.parse(read("data", "social_links.json"));

// each "→ <Arcana> <rank>" line of src/schedule.txt, in the Schedule's order
const rankLines = read("src", "schedule.txt")
  .trim()
  .split("\n")
  .flatMap((row) => {
    const [date, , facts] = row.split("|");
    return facts.split(";").flatMap((fact) => {
      const [, arcana, rank] = fact.match(/→ ([A-Za-z ]+?) (\d+)/) || [];
      if (!socialLinks[arcana]) return [];
      return [{ arcana, rank: +rank, date, text: fact.trim() }];
    });
  });

module.exports = { socialLinks, rankLines };
