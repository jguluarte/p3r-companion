import { GameState } from "./game_state.js";

      {
        const SLOTS = {
          EM: ["Early morning", 0],
          M: ["Morning", 1],
          L: ["Lunch", 2],
          A: ["Afternoon", 3],
          D: ["Daytime", 4],
          AS: ["After school", 5],
          E: ["Evening", 6],
          DH: ["Dark Hour", 7],
        };
        const MONTHS = [
          "",
          "January",
          "February",
          "March",
          "April",
          "May",
          "June",
          "July",
          "August",
          "September",
          "October",
          "November",
          "December",
        ];
        const WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
        const REDUCED = window.matchMedia
          ? matchMedia("(prefers-reduced-motion: reduce)")
          : { matches: false };
        const KEY = "p3r-100-v1",
          HKEY = "p3r-100-hide",
          LKEY = "p3r-100-lvl";
        const esc = (s) =>
          String(s).replace(
            /[&<>"']/g,
            (c) =>
              ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;",
              })[c],
          );
        const yr = (m) => (m >= 4 ? 2009 : 2010);
        const sk = (m, d) => yr(m) * 10000 + m * 100 + d;
        const md = (day) => `${day.m}/${day.d}`;

        /* ---------- Arcana and Persona data ---------- */
        const ARC_ORDER = [
          "Fool",
          "Magician",
          "Priestess",
          "Empress",
          "Emperor",
          "Hierophant",
          "Lovers",
          "Chariot",
          "Justice",
          "Hermit",
          "Fortune",
          "Strength",
          "Hanged Man",
          "Death",
          "Temperance",
          "Devil",
          "Tower",
          "Star",
          "Moon",
          "Sun",
          "Judgement",
          "Aeon",
        ];
        const ARC = {};
        ARC_ORDER.forEach((n, i) => {
          ARC[n] = {
            n,
            i,
            slug: n.toLowerCase().replace(/ /g, "-"),
            c: `oklch(0.8 0.13 ${Math.round(15 + (((i * 5) % 22) * 360) / 22)})`,
          };
        });
        const SOCIAL_LINKS = JSON.parse(
          document.getElementById("social-links").textContent,
        );
        const SOCIAL_LINK_BONUS = JSON.parse(
          document.getElementById("social-link-bonus").textContent,
        );
        const LINKED_EPISODES = JSON.parse(
          document.getElementById("linked-episodes").textContent,
        );
        const SOCIAL_STATS = JSON.parse(
          document.getElementById("social-stats").textContent,
        );
        const CARRY_LIMIT = JSON.parse(
          document.getElementById("carry-limit").textContent,
        );
        const ARCDATA = {
          Fool: {
            ps: "Orpheus 1,Slime 12,Legion 26,Black Frost 37,Ose 41,Decarabia 54,Loki 69,Susano-o 77,Orpheus Telos 91",
          },
          Magician: {
            ps:
              "Nekomata 3,Jack Frost 8,Jack-o'-Lantern 15,Hua Po 19,Sati 29," +
              "Orobas 39,Rangda 50,Surt 60,Futsunushi 74",
          },
          Priestess: {
            ps: "Apsaras 2,Unicorn 11,High Pixie 20,Sarasvati 32,Ganga 41,Parvati 48,Kikuri-Hime 61,Scathach 75",
          },
          Empress: {
            ps: "Leanan Sidhe 21,Yakshini 32,Hariti 48,Gabriel 62,Skadi 68,Mother Harlot 77,Alilat 84",
          },
          Emperor: {
            ps: "Forneus 7,Oberon 16,Take-Mikazuchi 23,King Frost 34,Naga Raja 43,Belphegor 53,Barong 63,Odin 74",
          },
          Hierophant: {
            ps: "Omoikane 7,Berith 13,Shiisaa 23,Flauros 33,Thoth 40,Mishaguji 48,Daisoujou 59,Kohryu 71",
          },
          Lovers: {
            ps: "Pixie 2,Silky 5,Tam Lin 13,Narcissus 23,Queen Medb 28,Saki Mitama 36,Titania 49,Raphael 60,Cybele 67",
          },
          Chariot: {
            ps: "Ara Mitama 6,Chimera 9,Zouchouten 14,Mithras 24,Oni 31,Shiki-Ouji 45,Koumokuten 52,Thor 64",
          },
          Justice: {
            ps: "Angel 4,Archangel 10,Principality 16,Power 25,Virtue 32,Dominion 42,Throne 52,Melchizedek 66",
          },
          Hermit: {
            ps: "Onmoraki 8,Naga 17,Lamia 25,Mothman 31,Dakini 38,Kurama Tengu 46,Nebiros 52,Kumbhanda 61,Arahabaki 68",
          },
          Fortune: {
            ps: "Fortuna 15,Sandman 20,Kushi Mitama 28,Clotho 37,Lachesis 44,Atropos 56,Norn 65,Lakshmi 73",
          },
          Strength: {
            ps:
              "Valkyrie 10,Rakshasa 15,Matador 22,Jikokuten 29,Hanuman 36," +
              "White Rider 46,Siegfried 54,Kali 63,Atavaka 72",
          },
          "Hanged Man": {
            ps: "Inugami 10,Take-Minakata 20,Orthrus 27,Vasuki 38,Hecatoncheires 47,Mada 57,Hell Biker 65,Attis 73",
          },
          Death: {
            ps: "Pisaca 15,Pale Rider 23,Loa 33,Samael 41,Mot 58,Alice 68,Thanatos 78",
          },
          Temperance: {
            ps: "Nigi Mitama 12,Mitra 22,Genbu 30,Seiryu 38,Okuninushi 44,Suzaku 55,Byakko 63,Yurlungur 71",
          },
          Devil: {
            ps: "Lilim 8,Mokoi 18,Baphomet 30,Incubus 37,Succubus 47,Pazuzu 56,Lilith 65,Abaddon 76,Beelzebub 81",
          },
          Tower: {
            ps: "Eligor 31,Cu Chulainn 40,Bishamonten 60,Qitian Dasheng 67,Mara 75,Masakado 79,Shiva 82,Chi You 86",
          },
          Star: {
            ps: "Neko Shogun 17,Setanta 29,Kaiwan 42,Ganesha 51,Garuda 64,Houou 70,Saturnus 76,Helel 88",
          },
          Moon: {
            ps:
              "Gurulu 14,Yamata-no-Orochi 25,Girimekhala 39,Dionysus 49," +
              "Chernobog 56,Seth 62,Baal Zebul 72,Sandalphon 80",
          },
          Sun: {
            ps: "Yatagarasu 24,Thunderbird 35,Quetzalcoatl 45,Jatayu 55,Horus 67,Vishnu 78,Asura 85",
          },
          Judgement: {
            ps: "Anubis 40,Trumpeter 59,Michael 70,Satan 82,Lucifer 89,Messiah 91",
          },
          Aeon: {
            ps: "Nidhoggr 47,Uriel 57,Ananta 73,Metatron 87",
          },
        };
        const PERS = {};
        for (const a of ARC_ORDER)
          for (const s of ARCDATA[a].ps.split(",")) {
            const m = s.match(/^(.*) (\d+)$/);
            PERS[m[1]] = { n: m[1], l: +m[2], a };
          }
        const plink = (n) => {
          const p = PERS[n];
          return p && typeof pn === "function"
            ? pn(n)
            : p
              ? `<a href="#p/${n
                  .toLowerCase()
                  .replace(/[^a-z0-9]+/g, "-")
                  .replace(/^-|-$/g, "")}">${esc(n)}</a>`
              : esc(n);
        };

        /* ---------- schedule parse ---------- */
        const days = [];
        const byKey = new Map();
        for (const line of document
          .getElementById("data")
          .textContent.trim()
          .split("\n")) {
          const [mdS, slot, facts] = line.split("|");
          const [m, d] = mdS.split("/").map(Number);
          const k = sk(m, d);
          let day = byKey.get(k);
          if (!day) {
            day = { m, d, k, slots: [] };
            byKey.set(k, day);
            days.push(day);
          }
          day.slots.push({
            slot,
            items: facts
              .split(";")
              .map((t, i) => ({ id: `${m}-${d}-${slot}-${i}`, t: t.trim() })),
          });
        }
        days.sort((a, b) => a.k - b.k);
        for (const day of days)
          day.slots.sort((a, b) => SLOTS[a.slot][1] - SLOTS[b.slot][1]);
        const order = [];
        for (const day of days)
          for (const s of day.slots)
            for (const it of s.items) {
              it.day = day;
              it.slot = s.slot;
              order.push(it);
            }
        const cutK = sk(4, 18),
          cutS = SLOTS.E[1];
        const defaultDone = () =>
          new Set(
            order
              .filter(
                (it) =>
                  it.day.k < cutK ||
                  (it.day.k === cutK && SLOTS[it.slot][1] < cutS),
              )
              .map((it) => it.id),
          );

        /* classify each line: Social Link (by Arcana) or an activity type */
        const RANK = new RegExp(`→ (${ARC_ORDER.join("|")}) (\\d+)`);
        const WHO = {};
        for (const [a, link] of Object.entries(SOCIAL_LINKS))
          if (link.schedule_name) WHO[link.schedule_name] = a;
        const WHO_RE = new RegExp(
          `^(${Object.keys(WHO).join("|")})(?= \\(| →| event|$)`,
        );
        const PHONE = /^Accept (\w+)'s phone invite/;
        const SETUP = [
          [/^(Talk to )?Chihiro on 2F/, "Justice"],
          [/give Maiko/, "Hanged Man"],
          [/Bookworms|Persimmon Leaf/, "Hierophant"],
          [/monk|^Drinks in order/, "Tower"],
          [/young man's pen|Red Fountain Pen/, "Sun"],
        ];
        const CATS = {
          link: "Linked Episode",
          vel: "Persona",
          req: "Request",
          tart: "Tartarus",
          cls: "School",
          stat: "Stats",
          money: "Money",
          dorm: "Dorm",
          story: "Story",
          misc: "",
        };
        const FORCED = /^(Story event|Story battle|Automatic event)/;
        /* which social stat a line raises. Sources: MegaTen Wiki (Social Stat,
           P3R table), Dexerto (arcade schedule), RPG Site (social stats guide).
   Be Blue V and Screen Shot jobs stay untagged: the sources disagree on their stats */
        const STAT_OF = [
          [/→ (Courage|Charm|Academics)/, (m) => m[1]],
          [/^Arcade: You're the Answer/, "Academics"],
          [/^Arcade: House of the Deceased/, "Courage"],
          [/^Arcade: High School of Youth/, "Charm"],
          [/^Arcade: raise Persona stats/, "Persona stats"],
          [/Big Eater Challenge/, "Academics, Charm, Courage"],
          [/^Wild Duck Burger/, "Courage"],
          [/^Wakatsu/, "Academics"],
          [/^Hagakure Ramen/, "Charm?"],
          [/^Karaoke/, "Courage"],
          [
            /^Study/,
            "Academics" /* the schedule's own study lines raise Academics */,
          ],
          [/^Nurse's office medicine/, "Courage"],
          [/^Paulownia cafe: part-time job/, "Charm, Courage"],
        ];
        const STAT_NOTE = {
          "Charm?":
            "RPG Site and the schedule (PowerPyx, 6/4) say Charm; MegaTen Wiki says Courage",
        };
        function statOf(t) {
          for (const [re, v] of STAT_OF) {
            const m = t.match(re);
            if (m) return typeof v === "function" ? v(m) : v;
          }
          const software = Object.keys(SOCIAL_STATS.software).find((name) =>
            t.startsWith(`Dorm computer: ${name}`),
          );
          if (software) return SOCIAL_STATS.software[software].stat;
          const classActivity = Object.keys(SOCIAL_STATS.class).find((start) =>
            t.startsWith(start),
          );
          if (classActivity) return SOCIAL_STATS.class[classActivity].stat;
          return null;
        }
        function classify(t) {
          let m = t.match(RANK);
          if (m) {
            const a = m[1];
            return {
              k: "sl",
              a,
              rank: +m[2],
              story:
                a === "Fool" ||
                a === "Death" ||
                a === "Judgement" ||
                /^(Story|Automatic|Reach floor)/.test(t),
            };
          }
          m = t.match(WHO_RE);
          if (m) return { k: "sl", a: WHO[m[1]] };
          m = t.match(PHONE);
          if (m && WHO[m[1]]) return { k: "sl", a: WHO[m[1]] };
          for (const [re, arc] of SETUP)
            if (re.test(t)) return { k: "sl", a: arc, story: true };
          if (/Linked Episode/.test(t)) return { k: "link" };
          if (
            /Velvet Room|[Ff]use |[Ff]usion|compendium|Persona|Colorless Mask/.test(
              t,
            )
          )
            return { k: "vel" };
          if (/[Rr]equest|Elizabeth/.test(t)) return { k: "req" };
          if (
            /Tartarus|Reach floor|Reach level|Monad|missing person|Twilight|[Cc]hest|Reaper|Nyx|Story battle|Theurgy|Odd Morsel|materials out/.test(
              t,
            )
          )
            return { k: "tart" };
          if (
            /Class answer|Class question|[Ee]xam|Stay awake|Career experience|Summer school|Leave the classroom/.test(
              t,
            )
          )
            return { k: "cls", stat: statOf(t) };
          if (/^Dorm computer:/.test(t)) return { k: "dorm", stat: statOf(t) };
          {
            const st = statOf(t);
            if (st) return { k: "stat", stat: st };
          }
          if (/^Club Escapade: buy/.test(t)) return { k: "money" };
          if (/Sell|¥|part-time|fortune reading|Police station/.test(t))
            return { k: "money" };
          if (
            /Read with|Cook with|[Gg]arden|Walk Koromaru|Watch TV|Watch a DVD|Make coffee|Tea with|Brush Koromaru|[Pp]lant |[Hh]arvest/.test(
              t,
            )
          )
            return { k: "dorm" };
          if (/Story event|Automatic event/.test(t)) return { k: "story" };
          return { k: "misc" };
        }
        for (const it of order) it.c = classify(it.t);
        order.forEach((it, i) => (it.ix = i));
        function personaStep(t) {
          let m = t.match(/^Have (.+) \(cards or fusion\)$/);
          if (m) {
            const ns = m[1].split(/, | and /);
            if (ns.every((n) => CP[n]))
              return {
                verb: "Have",
                ns,
                recs: ns.map(() => null),
                get head() {
                  return `Have these ${this.ns.length} Personas (cards or fusion)`;
                },
              };
          }
          m = t.match(/^Fuse (.+)$/);
          if (m) {
            const parts = m[1]
              .split(", then ")
              .map(
                (x) =>
                  x.trim().match(/^(.+?) from (.+) \+ (.+)$/) || [
                    null,
                    x.trim(),
                  ],
              );
            const ns = parts.map((r) => r[1]);
            if (ns.every((n) => CP[n]))
              return {
                verb: "Fuse",
                ns,
                recs: parts.map((r) => (r[2] ? [r[2], r[3]] : null)),
                head: ns.length > 1 ? `Fuse ${ns.length} Personas` : null,
              };
          }
          m = t.match(/^Velvet Room: fuse (.+?) \((.+) \+ (.+)\)$/);
          if (m && CP[m[1]])
            return {
              verb: "Fuse",
              ns: [m[1]],
              recs: [[m[2], m[3]]],
              head: null,
              pre: "Velvet Room: ",
            };
          m = t.match(/^Velvet Room: summon (.+) from the compendium$/);
          if (m && CP[m[1]])
            return {
              verb: "Summon",
              ns: [m[1]],
              recs: [null],
              head: null,
              pre: "Velvet Room: ",
              post: " from the compendium",
              cost: 1,
            };
          return null;
        }
        /* hangouts that can raise a rank: rank-ups past 1, and hangouts or
           phone invites with no rank given. Not rank 1, setup or story steps */
        const earns = (it) =>
          it.c.k === "sl" &&
          !it.c.story &&
          (it.c.rank ? it.c.rank >= 2 : !/\bevent\b/i.test(it.t));
        /* Social Links between one Dark Hour and the next: the Velvet Room
           visit in that Dark Hour is the time to fuse for them */
        const PREP = new Map();
        {
          let anchor = null;
          for (const it of order) {
            if (it.slot === "DH") {
              if (anchor !== it.day) {
                anchor = it.day;
                PREP.set(anchor.k, []);
              }
            } else if (earns(it)) {
              it.win = anchor ? anchor.k : 0;
              if (anchor) PREP.get(anchor.k).push(it);
            }
          }
        }
        const findIt = (f) =>
          order.find((it) =>
            typeof f === "string" ? it.t.includes(f) : f.test(it.t),
          );

        /* gates: what unlocks each locked Persona */
        const GATES = {};
        const UNL = new Map();
        const addUnl = (it, p) => {
          if (!it) return;
          if (!UNL.has(it.id)) UNL.set(it.id, []);
          UNL.get(it.id).push(p);
        };
        for (const a of ARC_ORDER) {
          const { rank_10_persona: p, rank_10_item: item } = SOCIAL_LINKS[a];
          const it = findIt(new RegExp(`→ ${a} 10(?!\\d)`));
          ARCDATA[a].maxIt = it;
          GATES[p] = { it, why: `${a} rank 10${item ? ` (${item})` : ""}` };
          addUnl(it, p);
        }
        for (const [who, episode] of Object.entries(LINKED_EPISODES)) {
          const { persona: p, item } = episode;
          const it = findIt(episode.last_line);
          const unlocksOn = episode.persona_unlocks_on;
          GATES[p] = {
            it,
            after: unlocksOn && sk(...unlocksOn.split("/").map(Number)),
            why: `${who}'s Linked Episode (${item})`,
          };
          addUnl(it, p);
        }
        {
          const it = findIt("receive the Colorless Mask");
          GATES["Orpheus Telos"] = {
            it,
            why: "Colorless Mask, all Social Links at rank 10",
          };
          addUnl(it, "Orpheus Telos");
        }

        /* ---------- state ---------- */
        let state = { done: defaultDone(), t: 0, lvl: null };
        /* saved checkoffs: a list, or ids joined by commas; anything else is not a save */
        const doneSet = (d) =>
          Array.isArray(d)
            ? new Set(d.filter((x) => typeof x === "string"))
            : typeof d === "string"
              ? new Set(d.split(",").filter(Boolean))
              : null;
        try {
          const raw = localStorage.getItem(KEY);
          if (raw) {
            const v = JSON.parse(raw);
            const s = doneSet(v.done);
            if (s) state.done = s;
            state.t = +v.t || 0;
          }
        } catch (e) {}
        const lvNum = (v) => {
          const l = Math.round(+v);
          return l >= 1 && l <= 99 ? l : null;
        };
        try {
          state.lvl = lvNum(localStorage.getItem(LKEY));
        } catch (e) {}
        try {
          if (localStorage.getItem(HKEY) === "0")
            document.body.classList.remove("hide");
        } catch (e) {}

        const atK = () => {
          const nx = order.find((it) => !state.done.has(it.id));
          return nx ? nx.day.k : 99999999;
        };
        const gateK = (g) => Math.max(g.it.day.k, g.after || 0);
        const gateMd = (g) => {
          const k = gateK(g);
          return `${Math.floor(k / 100) % 100}/${k % 100}`;
        };
        const gateOpen = (g) =>
          !g ||
          !g.it ||
          ((state.done.has(g.it.id) || (PT.dateK || 0) >= g.it.day.k) &&
            (!g.after || progK() >= g.after));
        const reachLvl = () => {
          let L = 0;
          for (const it of order) {
            if (!state.done.has(it.id)) continue;
            const m = it.t.match(/^Reach level (\d+)/);
            if (m) L = Math.max(L, +m[1]);
          }
          return L;
        };
        const derivedLvl = () => reachLvl() || 10;
        const curLvl = () => Math.max(state.lvl || 0, reachLvl()) || 10;
        /* the schedule's level by a later day: its last "Reach level" target before that day, if above yours */
        const RLV = [];
        {
          let L = 0;
          for (const it of order) {
            const m = it.t.match(/^Reach level (\d+)/);
            if (m && +m[1] > L) {
              L = +m[1];
              RLV.push([it.day.k, L]);
            }
          }
        }
        const lvAt = (k) => {
          let L = curLvl();
          const nx = order.find((it) => !state.done.has(it.id));
          if (!nx || k <= nx.day.k) return L;
          for (const [dk, l] of RLV) {
            if (dk >= k) break;
            if (l > L) L = l;
          }
          return L;
        };
        /* the Persona to carry for an Arcana: one he carries; then the one the
           schedule has him get for that day; then one registered
   (cheapest to summon); then the strongest he can fuse. The Social Link bonus depends on the Arcana only */
        let BRING = new Map();
        function bringPick(a, L, avoid, ix) {
          const rt = ix == null ? null : routeAt(a, ix);
          const key =
            a +
            "|" +
            L +
            "|" +
            (avoid ? [...avoid].sort().join(",") : "") +
            "|" +
            (rt ? rt.p.n + rt.e.ix : "");
          if (BRING.has(key)) return BRING.get(key);
          const ps = COMP.personas.filter(
            (p) => p.a === a && !dlcOff(p) && available(p.n),
          );
          let r = null;
          const held = ps
            .filter(
              (p) =>
                (mine(p) || {}).held &&
                (!avoid || !avoid.has(p.n)) &&
                (ix == null ||
                  typeof routeUses !== "function" ||
                  !routeUses(p.n, ix)),
            )
            .sort((x, y) => y.l - x.l);
          const cost = (p) => {
            const o = mine(p);
            return o && o.cost != null
              ? { y: o.cost }
              : { y: estCost(p), est: 1 };
          };
          const reg = ps
            .filter((p) => {
              const o = mine(p) || {};
              return o.reg && (o.lvl || p.l) <= L;
            })
            .map((p) => ({ p, ...cost(p) }))
            .sort((x, y) => x.y - y.y);
          const dlc = ps
            .filter((p) => dlcOwned(p) && !mine(p))
            .map((p) => ({ p, y: estCost(p) }))
            .sort((x, y) => x.y - y.y);
          if (held.length) r = { p: held[0], how: "held" };
          else if (rt) r = { p: rt.p, how: "route", e: rt.e };
          else if (reg.length)
            r = { p: reg[0].p, how: "reg", y: reg[0].y, est: reg[0].est };
          else if (dlc.length)
            r = { p: dlc[0].p, how: "reg", y: dlc[0].y, dlc: 1, est: 1 };
          else {
            let b = null;
            for (const p of ps)
              if (p.k !== "d" && p.l <= L && (!b || p.l > b.l)) b = p;
            /* strict: nothing another pick or the schedule still needs; free:
               those too if registered, since he can summon them again */
            const strict = (x) => !avoid || !avoid.has(x.n),
              free = (x) => strict(x) || (mine(x) || {}).reg;
            const has = (x) => {
              const o = mine(x);
              return (
                (o && (o.reg || o.held)) || (ix != null && routeHas(x.n, ix))
              );
            };
            const tiers = [
              (rc) => rc.ings.every(strict) && rc.ings.every(has),
              (rc) => rc.ings.every(free) && rc.ings.every(has),
              (rc) => rc.ings.every(strict),
              (rc) => rc.ings.every(free),
            ];
            const RS = new Map(),
              rsOf = (q) => {
                if (!RS.has(q))
                  RS.set(
                    q,
                    q.rec
                      ? [{ ings: q.rec.map((n) => CP[n]), special: 1 }]
                      : sortRecipes(
                          recipesOf(q).filter((rc) =>
                            rc.ings.every(
                              (x) =>
                                !dlcOff(x) &&
                                available(x.n) &&
                                (x.k === "d" || x.l <= L || mine(x)),
                            ),
                          ),
                        ),
                  );
                return RS.get(q);
              };
            /* inside a tier, the recipe that takes the fewest Personas another
               pick still needs (each would cost a summon back) */
            const pickIn = (rs, f) => {
              let bst = null,
                bs = 1e9;
              for (const rc of rs)
                if (f(rc)) {
                  const s = avoid
                    ? rc.ings.filter((x) => avoid.has(x.n)).length
                    : 0;
                  if (s < bs) {
                    bs = s;
                    bst = rc;
                    if (!s) break;
                  }
                }
              return bst;
            };
            const best = (q) => {
              const rs = rsOf(q);
              for (const f of tiers) {
                const rc = pickIn(rs, f);
                if (rc) return rc;
              }
              return rs[0] || null;
            };
            /* the strongest one he can make from what he has */
            const cands = ps
              .filter((p) => p.k !== "d" && p.l <= L)
              .sort((x, y) => y.l - x.l);
            for (const f of tiers.slice(0, 2)) {
              for (const q of cands) {
                const rc = pickIn(rsOf(q), f);
                if (rc) {
                  r = { p: q, how: "fuse", rc };
                  break;
                }
              }
              if (r) break;
            }
            /* failing that, the one closest to doable: fewest ingredients he
               lacks (one he can fuse from what he has counts less), then the
               lowest level */
            if (!r && b) {
              const one = (y) => recipesOf(y).some((rc) => rc.ings.every(has));
              let bq = null,
                bc = 1e9,
                brc = null;
              const cost = (rc) =>
                rc.ings.reduce(
                  (s, y) =>
                    s +
                    (has(y) ? 0 : one(y) ? 1 : 3) +
                    (avoid && avoid.has(y.n) ? 0.5 : 0),
                  0,
                );
              for (const q of cands.slice().reverse())
                for (const rc of rsOf(q)) {
                  const c = cost(rc);
                  if (c < bc) {
                    bc = c;
                    bq = q;
                    brc = rc;
                  }
                }
              r = bq
                ? { p: bq, how: "fuse", rc: brc }
                : { p: b, how: "fuse", rc: best(b) };
            }
          }
          BRING.set(key, r);
          return r;
        }
        /* what the schedule says about a pick it hands him */
        const routeText = (e) =>
          e.kind === "fuse"
            ? `the schedule fuses it on ${md(e.it.day)} (${e.rec.join(" + ")})`
            : e.kind === "summon"
              ? `the schedule summons it on ${md(e.it.day)}`
              : `the schedule has you get it by ${md(e.it.day)}`;
        /* clash: ingredients that another pick, or an earlier fusion, already needs */
        const andList = (a) =>
          a.length > 1
            ? a.slice(0, -1).join(", ") + " and " + a[a.length - 1]
            : a[0];
        const howText = (b, x = {}) => {
          const { clash, lack, again, uses } = x,
            yn = (a) => `${yen(a.y)}${a.est ? " est." : ""}`;
          /* a Persona an earlier Dark Hour box gets him: he has it by then, but not yet */
          if (b.from)
            return b.from.back
              ? `the one you summon back on ${md(b.from.it.day)}`
              : `the one you bring on ${md(b.from.it.day)}`;
          if (b.how === "held") return "carrying";
          if (b.how === "route") return routeText(b.e);
          /* a later hangout with the same pick: done once, for the first one */
          if (x.rep && x.it && x.rep !== x.it)
            return `the one you bring on ${md(x.rep.day)}`;
          const notes = [];
          const chain = !!b.rc && b.how !== "reg" && !(lack && lack.length),
            waitT = x.after
              ? `after the ${x.after.c.a} hangout on ${md(x.after.day)}`
              : "";
          if (x.after && !chain) notes.push(waitT);
          /* only for the Social Links coming up next: a pick above his level now (DLC Personas have no level cap) */
          const lvN =
            x.it &&
            NEARWIN.has(x.it.win || 0) &&
            b.p &&
            b.p.k !== "d" &&
            !(mine(b.p) || {}).reg &&
            b.p.l > curLvl()
              ? b.p.l
              : 0;
          if (lvN) notes.push(`once you're Lv ${lvN}`);
          const nt = notes.length ? ` (${notes.join("; ")})` : "";
          if (b.how === "reg")
            return x.backBy
              ? `you summon it back when you make ${x.backBy}`
              : `summon it (${yn(b)})${nt}`;
          if (!b.rc) return "fuse";
          const fz = `fuse ${b.rc.ings.map((y) => y.n).join(" + ")}`;
          /* a row he can't do yet: everything it waits for, and nothing to pay for until then */
          if (lack && lack.length)
            return (
              `${fz} once you have ${andList(lack)}` +
              `${lvN ? ` and you're Lv ${lvN}` : ""}` +
              `${
                x.after
                  ? ` (after the ${x.after.c.a} hangout on ${md(x.after.day)})`
                  : ""
              }`
            );
          /* a Persona fused away that isn't registered is gone for good: registering it comes first */
          const regs = [...new Set([...(clash || []), ...(uses || [])])],
            steps = [],
            back = (l) =>
              `summon ${andList(l.map((a) => `${a.n} (${yn(a)})`))} back`;
          if (regs.length) steps.push(`register ${andList(regs)}`);
          if (x.first && x.first.length)
            steps.push(
              `summon ${andList(x.first.map((a) => `${a.n} (${yn(a)})`))}`,
            );
          for (const q of x.pre || []) {
            if (q.before && q.before.length) steps.push(back(q.before));
            steps.push(`fuse ${q.I.map((z) => z.n).join(" + ")} into ${q.n}`);
          }
          if (x.regPre && x.regPre.length)
            steps.push(`register ${andList(x.regPre)}`);
          if (x.mid && x.mid.length) steps.push(back(x.mid));
          /* in a chain of fusions, name what the last one makes too */
          steps.push(fz + (x.pre && x.pre.length ? ` into ${b.p.n}` : "") + nt);
          if (again && again.length) steps.push(back(again));
          return (chain && waitT ? waitT + ": " : "") + steps.join(", then ");
        };
        /* picks use an estimated level until he types his own */
        const lvNote = () =>
          state.lvl
            ? ""
            : derivedLvl() === 10 &&
                !order.some(
                  (it) => /^Reach level/.test(it.t) && state.done.has(it.id),
                )
              ? `<p class="lvnote">Picks use your level on each day. Lv 10 now is a ` +
                `guess until you type yours in Settings.</p>`
              : `<p class="lvnote">Picks use your level on each day: Lv ${curLvl()} ` +
                `now, going by the last "Reach level" line you checked off. Type yours ` +
                `in Settings.</p>`;
        const pickLv = (b) => {
          const o = mine(b.p);
          return (o && o.lvl) || b.p.l;
        };

        /* ---------- compendium: reference data shared by every playthrough ---------- */
const COMP = JSON.parse(document.getElementById("comp").textContent);
const SK = Object.assign(Object.create(null), COMP.skills);
const ELN = {
  sla: "Slash",
  str: "Strike",
  pie: "Pierce",
  fir: "Fire",
  ice: "Ice",
  ele: "Elec",
  win: "Wind",
  lig: "Light",
  dar: "Dark",
  alm: "Almighty",
  ail: "Ailment",
  rec: "Recovery",
  sup: "Support",
  pas: "Passive",
  spe: "Special",
};
const ELS = {
  sla: "Sl",
  str: "Stk",
  pie: "Pi",
  fir: "Fi",
  ice: "Ic",
  ele: "El",
  win: "Wi",
  lig: "Li",
  dar: "Da",
  alm: "Al",
};
const RES = {
  w: ["Wk", "weak", "Weak"],
  s: ["Rs", "res", "Resist"],
  n: ["Nu", "nul", "Null"],
  r: ["Rp", "rep", "Repel"],
  d: ["Dr", "drn", "Drain"],
  "-": ["", "", ""],
};
const STATS = ["St", "Ma", "En", "Ag", "Lu"];
const slugOf = (n) =>
  n
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const CP = Object.create(null),
  BYSLUG = Object.create(null),
  NORM = Object.create(null),
  CPL = Object.create(null),
  SKL = Object.create(null);
/* normal fusion results: regular Personas, and DLC Personas without a special recipe once their pack is installed */
COMP.personas.forEach((p) => {
  p.ai = COMP.arcana.indexOf(p.a);
  p.slug = slugOf(p.n);
  CP[p.n] = p;
  BYSLUG[p.slug] = p;
  CPL[p.n.toLowerCase()] = p;
  if (p.k === "n" || (p.k === "d" && !p.rec))
    (NORM[p.a] = NORM[p.a] || []).push(p);
});
for (const a in NORM) NORM[a].sort((x, y) => x.l - y.l);
for (const s in SK) SKL[s.toLowerCase()] = s;
const findP = (v) => {
  v = String(v || "").trim();
  return CP[v] || CPL[v.toLowerCase()] || null;
};
const findS = (v) => {
  v = String(v || "").trim();
  return SK[v] ? v : SKL[v.toLowerCase()] || null;
};
const PACK = Object.create(null);
for (const k of COMP.packs) PACK[k.id] = k;
const PAIR_SPECIAL = new Map();
for (const p of COMP.personas)
  if (p.rec && p.rec.length === 2)
    PAIR_SPECIAL.set([...p.rec].sort().join("|"), p);
const PART_OF = new Map();
for (const p of COMP.personas)
  if (p.rec)
    for (const x of p.rec) {
      if (!PART_OF.has(x)) PART_OF.set(x, []);
      PART_OF.get(x).push(p);
    }
const REQ_UNLOCKS = COMP.personas
  .filter((p) => p.u && p.u.t === "req")
  .sort((a, b) => a.u.n - b.u.n);
const estCost = (p) => {
  const s = p.st.reduce((a, b) => a + b, 0);
  return 2000 + s * s;
};
const yen = (n) => "¥" + n.toLocaleString("en-US");
const more = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const pn = (n, extra) => {
  const p = typeof n === "string" ? CP[n] : n;
  if (!p) return esc(n);
  if (extra === undefined) extra = ownCls(p);
  return `<a class="pn${extra ? " " + extra : ""}" href="#p/${p.slug}" style="--c:${ARC[p.a].c}">${esc(p.n)}</a>`;
};
const lsum = (ps) => ps.reduce((s, p) => s + p.l, 0);

/* Tartarus guardian items: open at the schedule's first "Reach floor" past that floor */
const floorIts = order
  .map((it) => {
    const m = it.t.match(/^Reach floor (\d+)/);
    return m ? { it, f: +m[1] } : null;
  })
  .filter(Boolean);
for (const p of COMP.personas)
  if (p.u && p.u.t === "floor") {
    const fi = floorIts.find((x) => x.f > p.u.f);
    if (fi) {
      GATES[p.n] = {
        it: fi.it,
        why: `${p.u.item}, Tartarus ${p.u.f}F guardian (Game Rant, fan data)`,
      };
      addUnl(fi.it, p.n);
    }
  }

/* ---------- playthrough: his copy of the compendium, progress and settings ---------- */
const PTKEY = "p3r-pt-v1";
const START =
  "Orpheus"; /* the protagonist's first Persona: counts as registered and carried until he says otherwise */
const ptBlank = () => ({
  v: 1,
  t: 0,
  own: {},
  req: [],
  dlc: {},
  dateK: null,
  opts: { locked: false, ignore: false, showAboveLevel: false },
  plan: { t: "", s: "", sk: [] },
  calc: { a: "", b: "", m: "" },
  tr: {},
  cl: {},
});
/* reads saved data field by field, so a damaged save falls back to blanks instead of breaking the page */
function ptLoad(raw) {
  const v = JSON.parse(raw),
    b = ptBlank();
  const obj = (x) => !!x && typeof x === "object" && !Array.isArray(x),
    num = (x) => {
      x = Math.round(+x);
      return x > 0 && x < 1e7 ? x : null;
    },
    name = (x) => (typeof x === "string" && CP[x] ? x : "");
  if (!obj(v)) throw new Error("not a playthrough");
  b.t = +v.t || 0;
  if (obj(v.own))
    for (const n of Object.keys(v.own)) {
      const o = v.own[n];
      if (!CP[n] || !obj(o)) continue;
      const c = Math.round(+o.cost);
      b.own[n] = {
        ...("reg" in o ? { reg: !!o.reg } : {}),
        ...("held" in o ? { held: !!o.held } : {}),
        lvl: num(o.lvl) && num(o.lvl) < 100 ? num(o.lvl) : null,
        cost: o.cost !== null && o.cost !== "" && c >= 0 && c < 1e7 ? c : null,
        sk: Array.isArray(o.sk)
          ? o.sk.slice(0, 8).map((s) => (SK[s] ? s : ""))
          : [],
      };
    }
  if (Array.isArray(v.req))
    b.req = v.req
      .map(Number)
      .filter((n) => REQ_UNLOCKS.some((p) => p.u.n === n));
  if (obj(v.dlc))
    for (const k of Object.keys(v.dlc)) if (PACK[k]) b.dlc[k] = !!v.dlc[k];
  const dk = Math.round(+v.dateK);
  b.dateK = dk >= 20090407 && dk <= 20100305 ? dk : null;
  if (obj(v.opts)) {
    b.opts.locked = !!v.opts.locked;
    b.opts.ignore = !!v.opts.ignore;
    b.opts.showAboveLevel = !!v.opts.showAboveLevel;
  }
  if (obj(v.plan)) {
    b.plan.t = name(v.plan.t);
    b.plan.s = name(v.plan.s);
    b.plan.sk = Array.isArray(v.plan.sk)
      ? v.plan.sk.filter((s) => SK[s]).slice(0, 8)
      : [];
  }
  /* carried marks set aside while the schedule gave the same, and ones a fusion
     line used up, so unchecking gives them back */
  if (obj(v.tr))
    for (const n of Object.keys(v.tr)) if (CP[n]) b.tr[n] = !!v.tr[n];
  if (obj(v.cl))
    for (const k of Object.keys(v.cl))
      if (Array.isArray(v.cl[k]))
        b.cl[k] = v.cl[k].filter((n) => typeof n === "string" && CP[n]);
  if (obj(v.calc)) {
    b.calc.a = name(v.calc.a);
    b.calc.b = name(v.calc.b);
    b.calc.m = name(v.calc.m);
  }
  return b;
}
let PT = ptBlank();
try {
  const raw = localStorage.getItem(PTKEY);
  if (raw) PT = ptLoad(raw);
} catch (e) {}
var OWN_DIRTY = false;
/* writes this device only, with no new stamp */
function ptStore() {
  try {
    localStorage.setItem(PTKEY, JSON.stringify(PT));
  } catch (e) {}
}
/* a change: saved here now, and to his account by the page's save code */
/* his own tap repaints the Persona page at once: leave the text box he was in first, so what he typed saves */
function leaveBox(t) {
  const x = document.activeElement;
  if (
    x &&
    x !== t &&
    /^(INPUT|TEXTAREA)$/.test(x.tagName) &&
    !/^(checkbox|radio|button)$/.test(x.type)
  )
    x.blur();
}
function ptSave() {
  PT.t = Date.now();
  ptStore();
  if (typeof queueSave === "function") queueSave("p");
}
/* his entry for a Persona: registered or carried. The schedule lines he has checked off give a starting point
   (ROUTE_OWN), and Orpheus counts as carried; his own marks on the Persona page override both */
function baseOwn(n) {
  const r = typeof ROUTE_OWN === "function" ? ROUTE_OWN(n) : null;
  if (r) return r;
  return n === START ? { reg: true, held: true, def: true } : null;
}
function mine(p) {
  const b = baseOwn(p.n),
    o = PT.own[p.n];
  if (!o) return b; /* base is only ever reg or held */
  const e = Object.assign({}, b || {}, o);
  if ("reg" in o || "held" in o) {
    delete e.def;
    delete e.route;
  }
  return e.reg || e.held ? e : null;
}
/* keeps only what differs from the starting point, so checking or unchecking schedule lines still moves the rest */
function setOwn(n, patch) {
  const o = Object.assign({}, PT.own[n] || {}, patch),
    b = baseOwn(n);
  for (const k in o) if (o[k] == null) delete o[k];
  for (const k of ["reg", "held"])
    if (k in o && !!o[k] === !!(b && b[k]) && !(k === "reg" && o.reg))
      delete o[k];
  const e = Object.assign({}, b || {}, o);
  const typed = o.lvl != null || o.cost != null || (o.sk && o.sk.some(Boolean));
  if (!Object.keys(o).length || (!e.reg && !e.held && !b && !typed))
    delete PT.own[n];
  else PT.own[n] = o;
  refreshLocks();
  ptSave();
}

/* ---------- progress: what he can get at this point of the game ---------- */
const progK = () => PT.dateK || atK();
let LOCK = new Map(),
  LOCKV = 0;
/* a DLC pack he hasn't marked as owned: never usable, even when planning past his progress */
const dlcOff = (p) =>
  p.k === "d" && !!p.u && p.u.t === "dlc" && !PT.dlc[p.u.pack] && !mine(p);
function lockOf(p) {
  if (typeof p === "string") p = CP[p];
  if (!p) return null;
  if (LOCK.has(p.n)) return LOCK.get(p.n);
  let r = null;
  const u = p.u;
  const g = GATES[p.n];
  if (mine(p)) r = null; /* registered or carried proves it's unlocked */
  else if (u && u.t === "dlc")
    r = PT.dlc[u.pack]
      ? null
      : {
          why: `${PACK[u.pack].name} (DLC, not marked as owned)`,
          k: 9e9,
          dlc: u.pack,
        };
  else if (g && g.it && !gateOpen(g))
    r = { why: g.why, when: gateMd(g), k: gateK(g), day: g.it.day.k };
  else if (u && u.t === "req" && !PT.req.includes(u.n)) {
    const o = reqOpen(u.n);
    r = {
      why: `Elizabeth's request #${u.n}${o ? `, from ${o}` : ""}, ${u.ask || ""} (reward: ${u.item})`.replace(
        ", (",
        " (",
      ),
      k: 9e9,
      req: u.n,
    };
  } else if (p.rec) {
    for (const x of p.rec) {
      const w = lockOf(x);
      if (w && (!r || w.k > r.k))
        r = { ...w, why: `its recipe needs ${x}, which needs ${w.why}` };
    }
  }
  LOCK.set(p.n, r);
  return r;
}
function refreshLocks() {
  LOCK = new Map();
  LOCKV++;
}
const available = (n) => !lockOf(n);
const lockWhy = (n) => lockOf(n);
/* DLC Personas are summoned, with no level requirement */
const aboveLevel = (p) => p.k !== "d" && p.l > curLvl() && !mine(p);
/* ok: can get now. lvl: above his level. lock: an event, request or DLC first */
function statusOf(p) {
  const lk = lockOf(p);
  if (lk) return { s: "lock", lk };
  if (aboveLevel(p)) return { s: "lvl" };
  return { s: "ok" };
}
const lvOk = (lv) => PT.opts.ignore || lv <= curLvl();
const shown = (p) =>
  PT.opts.ignore || PT.opts.locked || statusOf(p).s === "ok" || !!mine(p);
const usable = (p) =>
  !dlcOff(p) && (PT.opts.ignore || !!mine(p) || statusOf(p).s === "ok");
/* the Persona browser's shown and usable: story locks only, never his level */
const listed = (p) => PT.opts.ignore || PT.opts.locked || available(p);
/* only a level he typed hides Personas, never the page's own estimate */
const hiddenByLevel = (p) =>
  !PT.opts.showAboveLevel && !!state.lvl && aboveLevel(p);
const obtainable = (p) => !dlcOff(p) && (PT.opts.ignore || available(p));
const whyText = (p) => {
  const st = statusOf(p);
  return st.s === "lock"
    ? `Locked: ${st.lk.why}${st.lk.when ? `, from ${st.lk.when}` : ""}` +
        `${
          p.k !== "d" && p.l > curLvl() ? `. You also need to be Lv ${p.l}` : ""
        }`
    : st.s === "lvl"
      ? `Needs Lv ${p.l}`
      : "";
};
/* lowercase a leading "Needs …" only; names (Personas, Arcana, people) keep their capital */
const lowFirst = (t) => (/^Needs /.test(t) ? "n" + t.slice(1) : t);
/* one sentence: "X is locked: ..." or "You need to be Lv N to fuse X" */
const whySentence = (p) => {
  const st = statusOf(p);
  return st.s === "lock"
    ? `${p.n} is locked: ${whyText(p).replace(/^Locked: /, "")}`
    : st.s === "lvl"
      ? `You need to be Lv ${p.l} to fuse ${p.n}`
      : "";
};
/* inside a recipe row: what each locked ingredient waits for, the level joined on with "and" */
const whyFor = (ps) =>
  ps
    .filter((p) => !usable(p))
    .map((p) => {
      const st = statusOf(p),
        lv = p.k !== "d" && p.l > curLvl();
      return `${p.n}: ${
        st.s === "lock"
          ? `${lowFirst(st.lk.why)}${
              st.lk.when ? `, from ${st.lk.when}` : ""
            }` + `${lv ? `, and Lv ${p.l}` : ""}`
          : `Lv ${p.l}`
      }`;
    })
    .join("; ");

/* ---------- fusion ---------- */
/* Two Arcana: the chart gives the Arcana; the result is the lowest Persona of it at or above
   floor(average base level)+1. Past the highest one, the fan data gives the highest (not confirmed by a guide).
   Same Arcana: the highest Persona at or below average+1, never an ingredient.
   Special-fusion Personas are never normal results; locked ones are skipped until unlocked. */
function fuse(A, B, ign) {
  if (A === B) return null;
  const sp = PAIR_SPECIAL.get([A.n, B.n].sort().join("|"));
  if (sp) return { p: sp, special: 1 };
  const ra = COMP.chart[A.ai][B.ai];
  if (ra < 0) return null;
  const list = NORM[COMP.arcana[ra]] || [],
    s = A.l + B.l;
  const ok = (p) => p !== A && p !== B && !dlcOff(p) && (ign || !lockOf(p));
  const tag = (r) => {
    if (r && r.p.k === "d") r.dlcr = 1;
    return r;
  };
  if (A.a !== B.a) {
    const t = Math.floor(s / 2) + 1;
    let top = null;
    for (const p of list) {
      if (!ok(p)) continue;
      if (p.l >= t) return tag({ p });
      top = p;
    }
    return tag(top ? { p: top, cap: 1 } : null);
  }
  let r = null,
    a = null,
    b = null;
  for (let i = list.length - 1; i >= 0; i--) {
    const p = list[i];
    if (!ok(p)) continue;
    if (!r && 2 * p.l <= s + 2) r = p;
    if (!a && 2 * p.l < s) a = p;
    if (!b && p.l <= Math.floor(s / 2)) b = p;
  }
  return tag(r ? { p: r, same: 1, differ: a !== r || b !== r } : null);
}
const TBS = {};
function table(ign) {
  ign = ign === undefined ? !!PT.opts.ignore : !!ign;
  const c = TBS[ign];
  if (c && c.v === LOCKV) return c;
  const fw = new Map(),
    rv = new Map(),
    ps = COMP.personas,
    add = (m, k, e) => {
      let l = m.get(k);
      if (!l) m.set(k, (l = []));
      l.push(e);
    };
  for (let i = 0; i < ps.length; i++)
    for (let j = i + 1; j < ps.length; j++) {
      const r = fuse(ps[i], ps[j], ign);
      if (!r) continue;
      const e = {
        a: ps[i],
        b: ps[j],
        r: r.p,
        special: r.special,
        differ: r.differ,
        cap: r.cap,
        dlcr: r.dlcr,
      };
      add(fw, ps[i], e);
      add(fw, ps[j], e);
      add(rv, r.p, e);
    }
  return (TBS[ign] = { v: LOCKV, fw, rv });
}
/* recipes that make T: its special recipe, or every normal pair */
const recipesOf = (T, ign) =>
  T.rec
    ? [{ ings: T.rec.map((n) => CP[n]), special: 1 }]
    : (table(ign).rv.get(T) || []).map((e) => ({
        ings: [e.a, e.b],
        differ: e.differ,
        special: e.special,
        cap: e.cap,
        dlcr: e.dlcr,
      }));
const ingScore = (p) => {
  const o = mine(p);
  return o && o.held ? 0 : o && o.reg ? 1 : usable(p) ? 2 : 3;
};
const sortRecipes = (rs) =>
  rs.sort(
    (x, y) =>
      x.ings.reduce((s, p) => s + ingScore(p), 0) -
        y.ings.reduce((s, p) => s + ingScore(p), 0) ||
      lsum(x.ings) - lsum(y.ings),
  );
/* a locked Persona has no recipes while locks count; with "show locked" on, list the ones that open later */
const recipesFor = (T) => {
  const lockedT = !PT.opts.ignore && !T.rec && statusOf(T).s === "lock";
  return {
    rs: sortRecipes(recipesOf(T, lockedT && PT.opts.locked ? true : undefined)),
    lockedT,
  };
};

/* ---------- skills and inheritance ---------- */
function canInherit(T, s) {
  const d = SK[s];
  if (!d) return { ok: false, why: "not a known skill" };
  if (!d[3]) return { ok: false, why: "never passed on by fusion" };
  const i = COMP.inheritElems.indexOf(d[0]);
  if (i < 0)
    return d[0] === "spe"
      ? { ok: false, why: "no fusion passes it on" }
      : { ok: true };
  return COMP.inheritTypes[T.inh][i] === "1"
    ? { ok: true }
    : { ok: false, why: `${T.n} can't inherit ${ELN[d[0]]} skills` };
}
const cantInherit = (T) =>
  COMP.inheritElems
    .filter((e, i) => COMP.inheritTypes[T.inh][i] === "0")
    .map((e) => ELN[e]);
const learnLv = (X, s) => {
  const r = X.sk.find(([n]) => n === s);
  return r ? r[1] || X.l : null;
};
/* skills X has now: the ones he entered; else its base skills plus what it learned by the level he entered */
function hasNow(X, s) {
  const o = mine(X);
  if (o && o.sk && o.sk.some(Boolean)) return o.sk.includes(s);
  const at = (o && o.lvl) || 0;
  return X.sk.some(([n, l]) => n === s && (l === 0 || l <= at));
}
/* how he gets X: carrying it (or starting the build from it), registered (summon for yen),
   a DLC Persona from a pack he owns (summon), or not at all */
const dlcOwned = (p) =>
  p.k === "d" && !!p.u && p.u.t === "dlc" && !!PT.dlc[p.u.pack];
function getIng(p, S) {
  const o = mine(p),
    start = S && p === S ? 1 : 0;
  if (o && o.held) return { k: "held", y: 0, reg: !!o.reg, start };
  if (o && o.reg)
    return {
      k: "reg",
      y: o.cost != null ? o.cost : estCost(p),
      est: o.cost == null,
      hi: o.cost == null && !!o.lvl && o.lvl > p.l,
      start,
    };
  if (dlcOwned(p)) return { k: "reg", y: estCost(p), est: 1, dlc: 1, start };
  if (start) return { k: "held", y: 0, start };
  return { k: "none", y: 0 };
}
/* what X brings to a fusion without help: a skill his copy has, or one it learns at a level he can reach */
function direct(X, s) {
  if (hasNow(X, s)) return { how: "has" };
  const lv = learnLv(X, s);
  if (!lv || !lvOk(lv)) return null;
  /* with its skills entered, a skill learned at or below its level was dropped: levelling won't bring it back */
  const o = mine(X);
  if (o && o.sk && o.sk.some(Boolean) && lv <= (o.lvl || X.l)) return null;
  return { how: "level", lv };
}
/* the same for a fresh copy, fused or summoned at base: its base skills, and what it learns by levelling */
function baseDirect(X, s) {
  const lv = learnLv(X, s);
  if (lv == null) return null;
  return lv <= X.l ? { how: "has" } : lvOk(lv) ? { how: "level", lv } : null;
}
const supplies = (Y, g, s) =>
  g.k === "none" || g.dlc ? baseDirect(Y, s) : direct(Y, s);
const okIng = (p, S) => p === S || usable(p);
const HOWRANK = { has: 0, level: 1, via: 2 };
const betterHow = (d, b) =>
  !b ||
  HOWRANK[d.how] < HOWRANK[b.how] ||
  (d.how === "level" && b.how === "level" && d.lv < b.lv);

/* every way to supply ingredient X: use or summon it, mark it missing, or fuse it first from a recipe that passes on
   wanted skills. Worked out once per X; each recipe then drops the ways that use its own ingredients or the target */
function optsAll(X, W, S, memo) {
  if (memo.has(X)) return memo.get(X);
  const g = getIng(X, S),
    out = [],
    dcov = new Map();
  for (const s of W) {
    const d = supplies(X, g, s);
    if (d) dcov.set(s, { X, ...d });
  }
  if (g.k !== "none")
    out.push({
      X,
      mode: g.k,
      g,
      cov: dcov,
      cost: g.y,
      summons: g.k === "reg" ? [[X, g]] : [],
      held: g.k === "held" ? [[X, g]] : [],
      miss: [],
      rc: null,
    });
  else
    out.push({
      X,
      mode: "none",
      cov: dcov,
      cost: 0,
      summons: [],
      held: [],
      miss: [X],
      rc: null,
    });
  /* the Persona he starts from is used as it is; one he carries isn't fused again while he holds it */
  if (g.start || g.k === "held") {
    memo.set(X, out);
    return out;
  }
  const can = W.filter((s) => !dcov.has(s) && canInherit(X, s).ok);
  if (g.k === "none" || can.length) {
    const cands = [];
    for (const rc of recipesOf(X)) {
      if (rc.ings.some((Y) => Y === X) || !rc.ings.every((Y) => okIng(Y, S)))
        continue;
      const gs = rc.ings.map((Y) => [Y, getIng(Y, S)]),
        cov = new Map();
      for (const s of W) {
        const d = baseDirect(X, s);
        if (d) cov.set(s, { X, ...d });
      }
      for (const s of W) {
        if (cov.has(s) || !canInherit(X, s).ok) continue;
        let b = null,
          by = null;
        for (const [Y, h] of gs) {
          const d = supplies(Y, h, s);
          if (d && betterHow(d, b)) {
            b = d;
            by = Y;
          }
        }
        if (b)
          cov.set(s, { X, how: "via", by, lv: b.how === "level" ? b.lv : 0 });
      }
      if (g.k !== "none" && ![...cov.keys()].some((s) => !dcov.has(s)))
        continue;
      cands.push({
        X,
        mode: "make",
        rc,
        cov,
        cost: gs.reduce((t, [, h]) => t + h.y, 0),
        summons: gs.filter(([, h]) => h.k === "reg"),
        held: gs.filter(([, h]) => h.k === "held"),
        miss: gs.filter(([, h]) => h.k === "none").map(([Y]) => Y),
      });
    }
    cands.sort(
      (a, b) =>
        b.cov.size - a.cov.size ||
        a.miss.length - b.miss.length ||
        a.cost - b.cost ||
        lsum(a.rc.ings) - lsum(b.rc.ings),
    );
    out.push(...cands);
  }
  memo.set(X, out);
  return out;
}
function optsFor(X, W, S, EX, memo) {
  const out = [];
  let mk = 0;
  for (const o of optsAll(X, W, S, memo)) {
    if (o.mode === "make") {
      if (o.rc.ings.some((Y) => EX.includes(Y)) || mk >= 6) continue;
      mk++;
    }
    out.push(o);
  }
  return out;
}
/* the date a request opens, from the Guide's request table, when that table gives one */
var REQOPEN = null;
function reqOpen(n) {
  if (!REQOPEN) {
    if (!document.querySelectorAll) return "";
    const rows = document.querySelectorAll("#reqs tbody tr");
    if (!rows.length) return "";
    REQOPEN = {};
    for (const tr of rows) {
      const td = tr.cells,
        a = td[1] && td[1].querySelector("a");
      if (a) REQOPEN[td[0].textContent.trim()] = a.textContent.trim();
    }
  }
  return REQOPEN[String(n)] || "";
}
/* a missing Persona costs more to plan around when it's a special fusion, and much more when it's locked */
const missWeight = (p) => (p.rec ? p.rec.length : 1) + (usable(p) ? 0 : 10);
/* a missing part he can fuse tonight from what he carries or has registered; a
   carried copy that isn't registered is used once */
function ownRecipe(p, inPlan, taken) {
  if (p.rec || dlcOff(p) || !usable(p)) return null;
  const r =
    sortRecipes(
      recipesOf(p).filter((x) =>
        x.ings.every((y) => {
          const o = mine(y) || {};
          return (
            usable(y) && !inPlan.has(y) && (o.reg || (o.held && !taken.has(y)))
          );
        }),
      ),
    )[0] || null;
  if (r) for (const y of r.ings) if ((mine(y) || {}).held) taken.add(y);
  return r;
}
function scoreSel(sel, W, S) {
  const cov = new Map();
  for (const o of sel)
    for (const [s, c] of o.cov) {
      const b = cov.get(s);
      if (!b || HOWRANK[c.how] < HOWRANK[b.how]) cov.set(s, c);
    }
  /* each copy he owns goes into one fusion. A registered one can be summoned again; one he only carries can't */
  const uses = new Map(),
    add = (p, g) => {
      const e = uses.get(p);
      if (e) e.n++;
      else uses.set(p, { g, n: 1 });
    };
  for (const o of sel) {
    if (o.mode === "held" || o.mode === "reg") add(o.X, o.g);
    else if (o.mode === "make")
      for (const [Y, g] of [...o.held, ...o.summons]) add(Y, g);
  }
  let clash = 0,
    extra = 0;
  /* a reg use already counts its summon in its option's cost; a held copy
     that's also registered costs a summon for each extra use */
  for (const [p, { g, n }] of uses)
    if (n > 1) {
      if (g.k === "reg") {
      } else if (g.reg) {
        const c = mine(p).cost;
        extra += (n - 1) * (c != null ? c : estCost(p));
      } else clash += n - 1;
    }
  /* a carried copy that's also the next Social Link pick has to be summoned back after */
  for (const [p, { g }] of uses)
    if (g.k === "held" && soonHas(p.n)) {
      if (g.reg) {
        const c = mine(p).cost;
        extra += c != null ? c : estCost(p);
      } else clash++;
    }
  const miss = sel.flatMap((o) => o.miss),
    leaves = sel.flatMap((o) => (o.mode === "make" ? o.rc.ings : [o.X]));
  return {
    sel,
    cov,
    uses,
    got: W.filter((s) => cov.has(s)).length,
    clash,
    miss: miss.length,
    missW: miss.reduce((t, p) => t + missWeight(p), 0),
    start: S && uses.has(S) ? 1 : 0,
    makes: sel.filter((o) => o.mode === "make").length,
    cost: sel.reduce((t, o) => t + o.cost, 0) + extra,
    lsum: lsum(leaves),
  };
}
const cmpSel = (x, y) =>
  y.got - x.got ||
  x.clash - y.clash ||
  x.missW - y.missW ||
  y.start - x.start ||
  x.makes - y.makes ||
  x.cost - y.cost ||
  x.lsum - y.lsum;
/* pick one way to supply each ingredient: every combination for small recipes, else one ingredient at a time */
function combine(rc, T, W, S, memo) {
  const I = rc.ings,
    os = I.map((X) => optsFor(X, W, S, [T, ...I.filter((Y) => Y !== X)], memo));
  let best = null;
  const better = (sc) => !best || cmpSel(sc, best) < 0;
  if (os.reduce((t, o) => t * o.length, 1) <= 400) {
    const walk = (i, sel) => {
      if (i === os.length) {
        const sc = scoreSel(sel, W, S);
        if (better(sc)) best = sc;
        return;
      }
      for (const o of os[i]) walk(i + 1, [...sel, o]);
    };
    walk(0, []);
  } else {
    let sel = os.map((o) => o[0]);
    for (let pass = 0; pass < 2; pass++)
      for (let i = 0; i < os.length; i++) {
        let b = scoreSel(sel, W, S);
        for (const o of os[i]) {
          const t = sel.slice();
          t[i] = o;
          const sc = scoreSel(t, W, S);
          if (cmpSel(sc, b) < 0) {
            b = sc;
            sel = t;
          }
        }
      }
    best = scoreSel(sel, W, S);
  }
  return best;
}

var SOONC = null;
function soonHas(n) {
  if (!SOONC) SOONC = new Map();
  if (!SOONC.has(n))
    SOONC.set(n, typeof soonPick === "function" && !!soonPick(n));
  return SOONC.get(n);
}
function buildPlans(T, want, S) {
  const memo = new Map(),
    ign = PT.opts.ignore;
  SOONC = null;
  const nat = [],
    inh = [],
    blocked = [];
  for (const s of want) {
    const lv = learnLv(T, s);
    if (lv != null) nat.push([s, lv]);
    else {
      const c = canInherit(T, s);
      c.ok ? inh.push(s) : blocked.push([s, c.why]);
    }
  }
  const plans = [];
  let skipped = 0;
  const rf = recipesFor(T),
    rs = rf.rs,
    lockedT = rf.lockedT || dlcOff(T);
  const tooHigh = !ign && T.k !== "d" && T.l > curLvl() && !mine(T);
  for (const rc of rs) {
    const ok = !lockedT && rc.ings.every((p) => okIng(p, S));
    if (!ok && !PT.opts.locked) {
      skipped++;
      continue;
    }
    const b = combine(rc, T, inh, S, memo);
    /* parts he can fuse tonight from his own count as steps with their summon costs, not as missing */
    const inPlan = new Set(
        [
          T,
          S,
          ...rc.ings,
          ...b.sel.flatMap((o) => (o.rc ? o.rc.ings : [])),
        ].filter(Boolean),
      ),
      taken = new Set(),
      own = new Map();
    let left = [],
      oc = 0;
    for (const Y of new Set(b.sel.flatMap((o) => o.miss))) {
      const pre = new Set(taken),
        r = ownRecipe(Y, inPlan, taken);
      if (!r) {
        left.push(Y);
        continue;
      }
      own.set(Y, r);
      /* a carried copy that's also the next Social Link pick: summon it back
         after if registered, else it clashes (as in scoreSel) */
      for (const y of r.ings) {
        const o = mine(y) || {},
          c = o.cost != null ? o.cost : estCost(y);
        if (!(o.held && !pre.has(y))) oc += c;
        else if (soonHas(y.n)) {
          if (o.reg) oc += c;
          else b.clash++;
        }
      }
    }
    /* a part two fusions need is made once by the steps, so the second use counts against the plan */
    {
      const all = b.sel.flatMap((o) => o.miss);
      b.clash += all.length - new Set(all).size;
    }
    if (own.size) {
      b.miss = left.length;
      b.missW = left.reduce((t, p) => t + missWeight(p), 0) + own.size * 0.5;
      b.cost += oc;
    }
    b.own = own;
    /* passing on more than one skill in one fusion isn't confirmed for every
       level, so such a plan isn't called ready */
    const multi =
      b.cov.size > 1 ||
      b.sel.some(
        (o) =>
          o.mode === "make" &&
          [...b.cov.values()].filter((c) => c.how === "via" && c.X === o.X)
            .length > 1,
      );
    plans.push({
      rc,
      ok: ok ? 1 : 0,
      ...b,
      multi,
      complete:
        ok && b.got === inh.length && !b.miss && !b.clash && !tooHigh && !multi
          ? 1
          : 0,
    });
  }
  plans.sort((x, y) => y.ok - x.ok || y.complete - x.complete || cmpSel(x, y));
  return { nat, inh, blocked, plans, skipped, lockedT, tooHigh };
}

/* ---------- views ---------- */
let listQ = "",
  listA = "",
  listMine = false;
const affCells = (r) =>
  COMP.elems
    .map((e, i) => {
      const c = RES[r[i]] || RES["-"];
      return (
        `<span class="af ${c[1]}" role="img" aria-label="${ELN[e]}: ` +
        `${c[2] || "normal"}" title="${ELN[e]}${c[2] ? ": " + c[2] : ""}"><b>` +
        `${ELS[e]}</b>${c[0] || "·"}</span>`
      );
    })
    .join("");
/* in the Personas list the two boxes already say registered or carrying, so only his own level shows */
const statusChip = (p, inList) => {
  const st = statusOf(p),
    o = mine(p);
  let h = "";
  if (o && !inList)
    h += `<span class="st mine">${o.held ? "Carrying" : "Registered"}${o.lvl ? ` · Lv ${o.lvl}` : ""}</span>`;
  else if (o && o.lvl) h += `<span class="st mine">Yours Lv ${o.lvl}</span>`;
  if (st.s === "lock")
    h +=
      `<span class="st lock">` +
      `${esc(
        st.lk.when
          ? `From ${st.lk.when}`
          : st.lk.dlc
            ? "Not owned"
            : st.lk.req
              ? `Request #${st.lk.req}` +
                `${reqOpen(st.lk.req) ? `, from ${reqOpen(st.lk.req)}` : ""}`
              : "Locked",
      )}</span>`;
  else if (st.s === "lvl") h += needsLv(p);
  return h;
};
/* shown only above the level the page goes by, which is never below a level he typed */
const needsLv = (p) =>
  `<span class="st lvl${state.lvl ? " hi" : ""}">Needs Lv ${p.l}</span>`;
const kindTag = (p) =>
  p.k === "s"
    ? `<span class="kt">Special</span>`
    : p.k === "d"
      ? `<span class="kt dlc">DLC</span>`
      : "";
const ownCls = (p, canGet = usable) =>
  canGet(p) ? (mine(p) ? "own" : "") : "lk";
/* a recipe's ingredient, with the level it needs when that level is all that keeps him from using it */
const ingHtml = (p, canGet) =>
  pn(p, ownCls(p, canGet)) + (canGet(p) && !usable(p) ? ` ${needsLv(p)}` : "");
const DIFFER =
  `<span class="flag" title="Guides give different rules for ` +
  `same-Arcana fusion. Check in game.">sources differ</span>`;
const CAPPED =
  `<span class="flag" title="These two add up past the highest Persona ` +
  `of the result's Arcana. The fan data (aqiu384) gives the highest one; ` +
  `no guide confirms it.">unconfirmed</span>`;
const DLCR =
  `<span class="flag" title="A DLC Persona as a normal fusion result: ` +
  `only the fan data (aqiu384) says so.">fan data only</span>`;
const FLAGNOTE =
  `<p class="lead"><span class="flag">sources differ</span>, <span ` +
  `class="flag">unconfirmed</span> and <span class="flag">fan data only` +
  `</span> mark a recipe the guides disagree on or don't confirm. Check ` +
  `it in game.</p>`;
const flagNote = (h) => (/class="flag" title=/.test(h) ? FLAGNOTE : "");
const flags = (rc) =>
  (rc.differ ? " " + DIFFER : "") +
  (rc.cap ? " " + CAPPED : "") +
  (rc.dlcr ? " " + DLCR : "");

/* where the Persona views think he is, and any option that changes what they show */
function ptNowText() {
  const from = atK();
  return PT.opts.ignore
    ? "Planning past your progress: every Persona and level counts, except DLC you don't own"
    : `At ${
        PT.dateK
          ? `${
              Math.floor(PT.dateK / 100) % 100
            }/${PT.dateK % 100} (date you set)`
          : from < 99999999
            ? `${Math.floor(from / 100) % 100}/${from % 100}`
            : "the end"
      }` + `, Lv ${curLvl()}`;
}
function settingsHtml() {
  const on = [PT.opts.locked && "showing what you can't get yet"].filter(
    Boolean,
  );
  return (
    `<p class="ptline"><span>${esc(ptNowText())}` +
    `${on.length ? ` · <span class="on">${on.join(", ")}</span>` : ""}` +
    `</span><button type="button" class="sm" data-openset>Change` +
    `</button></p>`
  );
}
function panelCompHtml() {
  return (
    `<h3 class="lab">Progress</h3><label class="ck"><input ` +
    `type="checkbox" data-opt="locked" ${PT.opts.locked ? "checked" : ""}>` +
    `<span>Show what I can't get yet` +
    `</span></label>
<label class="ck"><input type="checkbox" ` +
    `data-opt="ignore" ${PT.opts.ignore ? "checked" : ""}><span>Plan past ` +
    `my progress</span></label>
${setupHtml()}`
  );
}
/* the game's year runs April 2009 to March 2010, so a month and a day name one date */
const MON = [
  "",
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const yrOf = (m) => (m >= 4 ? 2009 : 2010),
  dimOf = (m) => new Date(yrOf(m), m, 0).getDate();
function dateFrom(m, d) {
  if (!m) return null;
  const k = yrOf(m) * 1e4 + m * 100 + Math.min(Math.max(1, d || 1), dimOf(m));
  return Math.max(20090407, Math.min(20100305, k));
}
function setupHtml() {
  const dk = PT.dateK,
    m = dk ? Math.floor(dk / 100) % 100 : 0,
    d = dk ? dk % 100 : 0;
  return (
    `<div>
<div><h3 class="lab">Game date</h3><p class="lead">Starts from ` +
    `what you've checked off. Pick a month to plan as if you were on ` +
    `another day. Your level is the field ` +
    `above.</p>
<div class="dsel"><label class="fld"><span>Month</span>` +
    `<select data-pt="month"><option value="">From what I've checked off` +
    `</option>${[4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2, 3]
      .map(
        (x) =>
          `<option value="${x}"${x === m ? " selected" : ""}>${MON[x]} ` +
          `${yrOf(x)}</option>`,
      )
      .join("")}` +
    `</select></label>
<label class="fld"><span>Day</span><select ` +
    `data-pt="day"${m ? "" : " disabled"}>` +
    `${Array.from(
      { length: m ? dimOf(m) : 31 },
      (_, i) =>
        `<option value="${i + 1}"${i + 1 === d ? " selected" : ""}>${i + 1}` +
        `</option>`,
    ).join("")}` +
    `</select></label></div></div>
<div><h3 class="lab">DLC owned</h3><p ` +
    `class="lead">Owned packs add their Personas to the compendium. <span ` +
    `class="unsure">Going by the fan data, they also become normal fusion ` +
    `results; no guide confirms it.</span></p>` +
    `${COMP.packs
      .map(
        (k) =>
          `<label class="ck"><input type="checkbox" data-pack="${k.id}" ` +
          `${PT.dlc[k.id] ? "checked" : ""}><span>${esc(k.name)} <small>` +
          `${k.personas.length} Personas</small></span></label>`,
      )
      .join("")}</div>
<div><h3 class="lab">Elizabeth's ` +
    `requests done</h3><p class="lead">Only the ones whose reward unlocks ` +
    `a Persona.</p>` +
    `${REQ_UNLOCKS.map(
      (p) =>
        `<label class="ck"><input type="checkbox" data-req="${p.u.n}" ` +
        `${PT.req.includes(p.u.n) ? "checked" : ""}><span>#${p.u.n} ` +
        `${esc(p.u.item)} <small>${
          p.u.ask ? esc(p.u.ask) + "; " : ""
        }unlocks ` +
        `${esc(p.n)}</small></span></label>`,
    ).join("")}</div>
</div>`
  );
}

function renderPersonas() {
  const el = document.getElementById("personas");
  if (!el.dataset.built) {
    el.dataset.built = 1;
    el.innerHTML =
      `<h2>Personas</h2><div id="pset"></div>
<div class="filt"><input type="search" ` +
      `id="pq" placeholder="Search Personas or skills" aria-label="Search ` +
      `Personas or skills"><select id="pa" aria-label="Arcana"><option ` +
      `value="">All Arcana</option>` +
      `${ARC_ORDER.map((a) => `<option>${a}</option>`).join("")}</select>
<select id="pm" aria-label="Which ` +
      `Personas"><option value="">All Personas</option><option ` +
      `value="1">Only mine</option>` +
      `</select></div>
<div class="tw"><table class="plist"><thead><tr>` +
      `<th>Persona</th><th class="n">Lv</th><th class="afh">Affinities</th>` +
      `<th>Status</th><th class="rgh"><span>Registered</span></th><th ` +
      `class="rgh"><span>Carrying</span></th></tr></thead><tbody id="prows">` +
      `</tbody></table></div><p class="lead" id="phid"></p>`;
    el.querySelector("#pq").addEventListener("input", (e) => {
      listQ = e.target.value.trim().toLowerCase();
      renderRows();
    });
    el.querySelector("#pa").addEventListener("change", (e) => {
      listA = e.target.value;
      renderRows();
    });
    el.querySelector("#pm").addEventListener("change", (e) => {
      listMine = !!e.target.value;
      renderRows();
    });
  }
  document.getElementById("pset").innerHTML = settingsHtml() + carryWarning();
  renderRows();
}
function renderRows() {
  let hid = 0,
    hidAbove = 0;
  const rows = COMP.personas.filter((p) => {
    if (listA && p.a !== listA) return false;
    if (listMine && !mine(p)) return false;
    if (
      listQ &&
      !p.n.toLowerCase().includes(listQ) &&
      !p.sk.some(([s]) => s.toLowerCase().includes(listQ))
    )
      return false;
    if (!listed(p)) {
      hid++;
      return false;
    }
    if (hiddenByLevel(p)) {
      hidAbove++;
      return false;
    }
    return true;
  });
  document.getElementById("prows").innerHTML =
    rows
      .map((p) => {
        const dim = !obtainable(p);
        return (
          `<tr class="${dim ? "dim" : ""}" style="--c:${ARC[p.a].c}"><td><span ` +
          `class="pill">${p.a}</span>${pn(p, ownCls(p, obtainable))}` +
          `${kindTag(p)}${
            listQ && !p.n.toLowerCase().includes(listQ)
              ? `<small class="skm">${p.sk
                  .filter(([s]) => s.toLowerCase().includes(listQ))
                  .slice(0, 2)
                  .map(
                    ([s, l]) =>
                      `${esc(s)} ${l ? `at Lv ${l}` : "from the start"}`,
                  )
                  .join(", ")}</small>`
              : ""
          }</td><td class="n">${p.l}` +
          `</td><td class="afc"><span class="afs">${affCells(p.r)}</span></td>` +
          `<td class="stc">${statusChip(p, 1)}</td>` +
          `${
            statusOf(p).s === "lock" || dlcOff(p)
              ? `<td class="rgc"></td><td class="rgc"></td>`
              : `<td class="rgc"><label class="lreg"><input type="checkbox" ` +
                `data-lreg="${esc(p.n)}" ${
                  (mine(p) || {}).reg ? "checked" : ""
                } ` +
                `aria-label="${esc(p.n)} registered"></label></td><td class="rgc">` +
                `<label class="lreg"><input type="checkbox" data-lheld="${esc(p.n)}" ` +
                `${
                  (mine(p) || {}).held ? "checked" : ""
                } aria-label="${esc(p.n)} ` +
                `carrying"></label></td>`
          }</tr>`
        );
      })
      .join("") || `<tr><td colspan="6">Nothing matches.</td></tr>`;
  const lockedNote = hid
    ? `${more(hid, "Persona", "Personas")} you can't get yet ` +
      `${hid === 1 ? "is" : "are"} hidden. Turn on "Show what I can't get ` +
      `yet" in Settings to see ${hid === 1 ? "it" : "them"}.`
    : "";
  const levelNote = hidAbove
    ? `${more(hidAbove, "Persona", "Personas")} above Lv ${curLvl()} ` +
      `${hidAbove === 1 ? "is" : "are"} hidden. Turn on "Show Personas ` +
      `above my level" in Settings to see ${hidAbove === 1 ? "it" : "them"}.`
    : "";
  document.getElementById("phid").textContent = [lockedNote, levelNote]
    .filter(Boolean)
    .join(" ");
}

function recipeRows(T, rs, limit, lockedT, canGet, mark) {
  const out = [];
  let hidden = 0;
  for (const rc of rs) {
    const ok = !lockedT && rc.ings.every(canGet);
    if (!ok && !PT.opts.locked && !rc.special) {
      hidden++;
      continue;
    }
    out.push({ rc, ok });
  }
  const n = out.length,
    cut = limit && n > limit ? out.slice(0, limit) : out;
  return {
    html: cut
      .map(({ rc, ok }) => {
        const w = whyFor(rc.ings.filter((p) => !canGet(p)));
        return (
          `<li class="${ok ? "" : "dim"}">` +
          `${rc.ings.map((p) => ingHtml(p, canGet)).join(" + ")}` +
          `${mark ? mark(rc) : ""}${flags(rc)}` +
          `${w ? ` <small>${esc(w)}</small>` : ""}</li>`
        );
      })
      .join(""),
    n,
    hidden,
    more: n - cut.length,
  };
}
const needLine = (n, listed) =>
  n
    ? `<p class="lead">${
        listed
          ? more(n, "more recipe needs", "more recipes need")
          : more(n, "recipe needs", "recipes need")
      }` + ` Personas you can't get yet.</p>`
    : "";

/* the warning when more Personas are marked carrying than the game lets him
   carry; his boxes stay as he set them */
function carryWarning() {
  const carried = COMP.personas.filter((p) => (mine(p) || {}).held).length;
  return carried > CARRY_LIMIT.most
    ? `<p class="carrywarn">You've marked ${carried} Personas as carrying; ` +
        `you can carry ${CARRY_LIMIT.most} at most.</p>`
    : "";
}
/* the header button: what he has of it, or a way to add it */
function mineBtn(p) {
  const o = mine(p) || {};
  return o.reg || o.held
    ? `<button type="button" class="mine-b" data-gomy>My copy: ` +
        `${o.held ? "carrying" : "registered"}` +
        `${o.lvl ? ` · Lv ${o.lvl}` : ""}</button>`
    : statusOf(p).s === "lock" || dlcOff(p)
      ? ""
      : `<button type="button" class="main" data-addreg="${esc(p.n)}">I have this Persona</button>`;
}
function renderPersona(slug) {
  const el = document.getElementById("persona");
  const p = BYSLUG[slug];
  if (!p) {
    el.innerHTML = `<p class="lead">No Persona by that name. <a href="#personas">All Personas</a></p>`;
    return;
  }
  const A = ARC[p.a],
    st = statusOf(p),
    o = mine(p) || {};
  const skillRows =
    p.sk
      .map(([s, l]) => {
        const d = SK[s] || [];
        return (
          `<tr><td class="n">${l ? l : "Base"}</td><td>${esc(s)}` +
          `${d[3] ? "" : ` <span class="flag">not passed on</span>`}</td><td>` +
          `${ELN[d[0]] || ""}</td><td class="n">${esc(d[1] || "")}</td><td>` +
          `${esc(d[2] || "Not in the sources")}</td></tr>`
        );
      })
      .join("") +
    (p.th || [])
      .map((s) => {
        const d = SK[s] || [];
        return (
          `<tr class="th"><td class="n">Theurgy</td><td>${esc(s)}</td><td>` +
          `${ELN[d[0]] || ""}</td><td class="n">${esc(d[1] || "")}</td><td>` +
          `${esc(d[2] || "")}</td></tr>`
        );
      })
      .join("");
  const no = cantInherit(p);
  const { rs: rs0, lockedT } = recipesFor(p);
  const sr = typeof SCHED_REC === "function" ? SCHED_REC(p) : null;
  const isSr = (rc) =>
    sr &&
    rc.ings.length === 2 &&
    sr.rec.every((n) => rc.ings.some((x) => x.n === n));
  const rs = sr ? [...rs0.filter(isSr), ...rs0.filter((rc) => !isSr(rc))] : rs0;
  const R = recipeRows(p, rs, 12, lockedT, obtainable, (rc) =>
    isSr(rc)
      ? ` <span class="kt">Schedule, ${sr.day.m}/${sr.day.d}</span>`
      : "",
  );
  const fw = (table().fw.get(p) || []).filter(
    (e) => !e.special || e.r.rec.length === 2,
  );
  const groups = new Map();
  let fwHidden = 0;
  for (const e of fw) {
    const partner = e.a === p ? e.b : e.a;
    const vis = (obtainable(partner) && obtainable(e.r)) || PT.opts.locked;
    if (!vis) {
      fwHidden++;
      continue;
    }
    if (!groups.has(e.r)) groups.set(e.r, []);
    groups.get(e.r).push({ partner, e });
  }
  const gl = [...groups].sort((x, y) => x[0].l - y[0].l);
  const becomes = gl
    .map(
      ([r, ps]) =>
        `<li class="${obtainable(r) ? "" : "dim"}"><span class="res">` +
        `${pn(r, ownCls(r, obtainable))} ` +
        `<small>${r.a} · Lv ${r.l}${ps[0].e.special ? " · special" : ""}` +
        `</small></span><span ` +
        `class="with">with ${ps
          .sort(
            (a, b) =>
              ingScore(a.partner) - ingScore(b.partner) ||
              a.partner.l - b.partner.l,
          )
          .map(
            (x) =>
              pn(x.partner, ownCls(x.partner, obtainable)) +
              (x.e.differ || x.e.cap || x.e.dlcr
                ? `<sup class="flag" title="` +
                  `${
                    x.e.differ
                      ? "Guides differ on same-Arcana results"
                      : x.e.cap
                        ? "Level rule past the top of an Arcana is unconfirmed"
                        : "Only the fan data makes DLC Personas normal results"
                  }">?</sup>`
                : ""),
          )
          .join(", ")}</span></li>`,
    )
    .join("");
  const partOf = (PART_OF.get(p.n) || [])
    .filter((r) => r.rec.length > 2)
    .filter((r) => {
      const vis =
        PT.opts.locked ||
        (obtainable(r) && r.rec.every((x) => !CP[x] || obtainable(CP[x])));
      if (!vis) fwHidden++;
      return vis;
    })
    .map(
      (r) =>
        `<li class="${obtainable(r) ? "" : "dim"}"><span class="res">` +
        `${pn(r, ownCls(r, obtainable))} ` +
        `<small>${r.a} · Lv ${r.l} · special</small></span><span ` +
        `class="with">with ${r.rec
          .filter((x) => x !== p.n)
          .map((x) => pn(x, ownCls(CP[x], obtainable)))
          .join(" + ")}</span></li>`,
    )
    .join("");
  const skOpts =
    o.sk && o.sk.some(Boolean)
      ? o.sk
      : p.sk.filter(([s, l]) => !l).map(([s]) => s);
  const nerd = p.n === "Arsene";
  const dlc =
    p.u && p.u.t === "dlc"
      ? `<p class="lead">From the ${esc(PACK[p.u.pack].name)}. Summon it from ` +
        `the compendium once the pack is installed, for ${yen(estCost(p))} ` +
        `est. <span class="unsure">One guide (Siliconera) says the first ` +
        `summon is free.</span>` +
        `${
          p.rec
            ? nerd
              ? " The fan data (aqiu384) also lists a special recipe for it, and The " +
                "Nerd Stash confirms it."
              : ` <span class="unsure">The fan data (aqiu384) also lists a special ` +
                `recipe for it; no guide confirms one.</span>`
            : ` <span class="unsure">The fan data (aqiu384) also lets it come out ` +
              `of normal fusions once installed; no guide confirms it.</span>`
        }</p>`
      : "";
  const lockedN = lockedT && !PT.opts.locked ? recipesOf(p, true).length : 0;
  const makeHead = p.rec
    ? p.k === "d"
      ? `<p class="lead">${
          nerd
            ? "Special recipe from the fan data and The Nerd Stash."
            : "Special recipe from the fan data only."
        }</p>`
      : `<p class="lead">Special fusion only.</p>`
    : lockedT && PT.opts.locked
      ? `<p class="lead">These open once ${esc(p.n)} is unlocked.</p>`
      : lockedN
        ? `<p class="lead">${more(lockedN, "recipe opens", "recipes open")} ` +
          `once ${esc(p.n)} is unlocked. Turn on "Show what I can't get yet" in ` +
          `Settings to see ${lockedN === 1 ? "it" : "them"}.</p>`
        : "";
  el.innerHTML =
    `<div class="ph" style="--c:${A.c}">${backLink("#personas", "All Personas")}
<div class="phh"><a class="pill" ` +
    `href="#social/${A.slug}">${p.a}</a><h2>${esc(p.n)}</h2><span ` +
    `class="lvb" title="Base level">Lv ${p.l}</span>${kindTag(p)}` +
    `${
      st.s !== "lock"
        ? statusChip(p).replace(/<span class="st mine">.*?<\/span>/, "")
        : statusChip(p).replace(
            /<span class="st (lvl|lock|mine)">.*?<\/span>/g,
            "",
          )
    }` +
    `${mineBtn(p)}</div>
${
  st.s === "lock"
    ? `<p class="lockwhy">${esc(whyText(p).replace(/([^.!?])$/, "$1."))}` +
      `${
        st.s === "lock" && st.lk.day
          ? ` <a href="#day-${st.lk.day}">See the day</a>`
          : ""
      }` +
      `${
        st.s === "lock" && st.lk.req
          ? ` <button type="button" class="sm" data-reqdone="${st.lk.req}">I've ` +
            `done this request</button>`
          : ""
      }</p>`
    : ""
}
${dlc}${(p.x || []).map((x) => `<p class="unsure">${esc(x)}</p>`).join("")}${settingsHtml()}</div>
<div class="pgrid" style="--c:${A.c}">
<section class="card"><h3>Stats` +
    `</h3><div class="stats" role="img" aria-label="` +
    `${STATS.map((x, i) => `${x} ${p.st[i]}`).join(", ")}">` +
    `${p.st
      .map(
        (v, i) =>
          `<span class="sn">${STATS[i]}</span><span class="sb"><i style="width:` +
          `${Math.round((v / Math.max(...p.st)) * 100)}%"></i></span><span ` +
          `class="sv">${v}</span>`,
      )
      .join("")}</div>
<h4>Affinities</h4><div class="afs ` +
    `big">${affCells(p.r)}</div><p class="lead">Wk weak, Rs resists, Nu ` +
    `nulls, Rp repels, Dr drains. Sl Slash, Stk Strike, Pi Pierce, then ` +
    `Fire, Ice, Elec, Wind, Light, Dark, Almighty.` +
    `</p></section>
<section class="card mycopy" id="mycopy" tabindex="-1"><h3>My copy</h3>
<div class="own" data-n="${esc(p.n)}` +
    `"><label class="ck"><input type="checkbox" data-own="reg" ` +
    `${o.reg ? "checked" : ""}><span>Registered in my compendium` +
    `</span></label>
<label class="ck"><input type="checkbox" data-own="held" ${o.held ? "checked" : ""}><span>Carrying it now</span></label>
${carryWarning()}
${
  o.def
    ? `<p class="lead">Your first Persona, so it counts as carried. Uncheck ` +
      `it if you've fused it away.</p>`
    : o.route
      ? `<p class="lead">Set from the schedule: you checked off the line that ` +
        `${o.held ? "gets it" : "uses it"} (${md(o.day)}). Change either box ` +
        `if your game differs.</p>`
      : ""
}
${
  o.reg || o.held
    ? `<div class="ofl"><label class="fld"><span>Level</span><input ` +
      `type="number" inputmode="numeric" min="1" max="99" data-own="lvl" ` +
      `value="${o.lvl || ""}" placeholder="` +
      `${p.l}"></label>
<label class="fld"><span>Summon cost</span><input ` +
      `type="number" inputmode="numeric" min="0" data-own="cost" value="` +
      `${o.cost != null ? o.cost : ""}" placeholder="${estCost(p)}">` +
      `</label></div>
<p class="why" data-ownmsg role="status" hidden></p><p ` +
      `class="lead">Leave cost empty to use the estimate, ${yen(estCost(p))} ` +
      `at base stats. <span class="unsure">Estimate from the fan data's ` +
      `formula; it matches the prices Samurai Gamers lists, such as Pixie ` +
      `¥2,169 and Thor ¥46,521.</span></p>
<h4>${esc(p.n)}'s skills now</h4>` +
      `<div class="osk">` +
      `${Array.from(
        { length: 8 },
        (_, i) =>
          `<input data-ac="s" autocomplete="off" autocapitalize="off" ` +
          `spellcheck="false" data-sk="${i}" value="${esc((o.sk || [])[i] || "")}` +
          `" placeholder="${esc(i < skOpts.length ? skOpts[i] : "empty")}" ` +
          `aria-label="Skill ${i + 1}">`,
      ).join("")}</div>
<p class="lead">Leave every slot ` +
      `empty to use its base skills, plus what it learns by the level above. ` +
      `Fill any slot and only the filled skills count. The Builder plans ` +
      `from these.</p>`
    : `<p class="lead">Not in your compendium yet. Check a box above once ` +
      `you have it, then enter its level, summon cost and skills.</p>`
}</div>
<p><a class="btn" href="#fuse" data-plan="${esc(p.n)}">Plan a build for ${esc(p.n)}</a></p></section>
<section class="card"><h3>How to ` +
    `make it</h3>${makeHead}` +
    `${
      R.html || !lockedN
        ? `<ul class="rl">` +
          `${
            R.html ||
            `<li>${
              p.k === "d" && !p.rec && dlcOff(p)
                ? "Mark its pack as owned in Settings to see recipes."
                : "No recipe you can use yet." +
                  (p.k !== "d" &&
                  !p.rec &&
                  !p.u &&
                  p.n !== START &&
                  !(typeof GATES !== "undefined" && GATES[p.n])
                    ? " Shuffle Time can also hand out Persona cards, depending on the floor."
                    : "")
            }</li>`
          }</ul>`
        : ""
    }
${flagNote(R.html)}${
      R.more
        ? `<p class="lead">${R.more} more. <a href="#fuse" data-make="` +
          `${esc(p.n)}">See them all</a></p>`
        : ""
    }` +
    `${needLine(R.hidden, !!R.html)}</section>
<section class="card wide"><h3>Skills` +
    `</h3><div class="tw"><table class="sk"><thead><tr><th class="n">Lv` +
    `</th><th>Skill</th><th>Type</th><th class="n">Cost</th><th>Effect</th>` +
    `</tr></thead><tbody>${skillRows}</tbody>` +
    `</table></div>
<p class="lead">Inherits: ${
      no.length ? `can't take ${no.join(", ")} skills.` : "any element."
    }` +
    `${
      p.h
        ? ` Heart item: ${esc(p.h[0])}` +
          `${
            p.h[1]
              ? `, at Lv ${p.h[1]} <span class="unsure">(level from one data set)</span>`
              : ""
          }.`
        : " No heart item."
    }` +
    `</p></section>
<section class="card"><h3>What it can become</h3><ul ` +
    `class="bl">` +
    `${
      becomes || (partOf ? "" : "<li>Nothing you can make with it yet.</li>")
    }` +
    `${partOf}</ul>` +
    `${
      /class="flag"/.test(becomes)
        ? `<p class="lead"><sup class="flag">?</sup> marks a result the guides ` +
          `disagree on or don't confirm. Check it in game.</p>`
        : ""
    }` +
    `${
      fwHidden
        ? `<p class="lead">` +
          `${
            becomes || partOf
              ? more(fwHidden, "more needs", "more need")
              : fwHidden + (fwHidden === 1 ? " result needs" : " results need")
          }` +
          ` a partner or result you can't get yet.</p>`
        : ""
    }</section>
</div>`;
}

/* one plan as steps in play order: summon, level the parents, fuse the parts, level, then the final fusion */
function planHtml(T, pl, i, S) {
  const rc = pl.rc,
    steps = [],
    shop = [],
    missing = [],
    used = new Map();
  /* how to get a Persona the plan lacks, without using the target, the start or anything else in this plan */
  const inPlan = new Set(
    [
      T,
      S,
      ...rc.ings,
      ...pl.sel.flatMap((o) => (o.rc ? o.rc.ings : [])),
    ].filter(Boolean),
  );
  const missHow = (p) => {
    if (dlcOff(p)) return `needs the ${esc(PACK[p.u.pack].name)}`;
    if (!usable(p)) return esc(lowFirst(whySentence(p)));
    if (p.rec) return `special fusion: ${p.rec.map(esc).join(" + ")}`;
    const r = sortRecipes(
      recipesOf(p).filter((x) =>
        x.ings.every((y) => usable(y) && !inPlan.has(y)),
      ),
    )[0];
    if (r) return `fuse ${r.ings.map((x) => esc(x.n)).join(" + ")}`;
    return recipesOf(p).some((x) => x.ings.every(usable))
      ? "its recipes use Personas this plan already uses"
      : "no fusion makes it from what you can get now";
  };
  /* a missing part whose recipe he already has (carried or registered) is fused from it as normal steps */
  const fromMine = (p) => (pl.own && pl.own.get(p)) || null;
  /* why he can't get a part yet, without its name: a pack he doesn't own, a lock, or his level */
  const cantGet = (p) =>
    dlcOff(p)
      ? `it needs the ${PACK[p.u.pack].name}`
      : usable(p)
        ? ""
        : statusOf(p).s === "lvl"
          ? `you need to be Lv ${p.l}`
          : whyText(p).replace(/^Locked: /, "");
  const gotFirst = new Set();
  const getFirst = (ps) => {
    const left = [];
    for (const Y of ps)
      if (gotFirst.has(Y)) {
        steps.push(
          `<span class="lockwhy">This plan uses ${pn(Y)} in two fusions, and ` +
            `these steps make one. Make a second the same way, or pick another ` +
            `plan.</span>`,
        );
        continue;
      } else if (!used.has(Y)) {
        gotFirst.add(Y);
        used.set(Y, 0);
        const r = fromMine(Y);
        if (r) {
          for (const y of r.ings) {
            const o = mine(y) || {};
            use(y, o.held && !used.get(y) ? { k: "held" } : { reg: true });
          }
          steps.push(
            `Fuse ${r.ings.map((x) => pn(x)).join(" + ")} into ${pn(Y)}.`,
          );
          continue;
        }
        left.push(Y);
        const h = missHow(Y);
        steps.push(
          cantGet(Y)
            ? `You need ${pn(Y)}, which you can't get yet: ${esc(cantGet(Y))}.`
            : /^(fuse|special fusion)/.test(h)
              ? `Get ${pn(Y)} first (${h}).`
              : `You need ${pn(Y)}. ${h.charAt(0).toUpperCase() + h.slice(1)}.`,
        );
      }
    return left;
  };
  const MULTI = ` <sup class="flag">?</sup>`;
  /* the first use of a copy he carries is free; a registered one is summoned
     for each use; a second use of one he only carries clashes */
  const use = (p, g) => {
    const n = used.get(p) || 0;
    used.set(p, n + 1);
    if (n === 0 && g.k === "held") {
      steps.push(
        g.start ? `Start from ${pn(p)}.` : `Use the ${pn(p)} you're carrying.`,
      );
      /* it may be what he brings to the next Social Link */
      const sp = typeof soonPick === "function" ? soonPick(p.n) : null,
        o = mine(p) || {};
      if (sp) {
        if (o.reg) {
          const c = o.cost != null ? o.cost : estCost(p);
          steps.push(
            `${pn(p)} is your ${esc(sp.a)} pick for ${md(sp.it.day)}: summon it back after.`,
          );
          shop.push([p, { y: c, est: o.cost == null, back: md(sp.it.day) }]);
        } else
          steps.push(
            `<span class="lockwhy">${pn(p)} is your ${esc(sp.a)} pick for ` +
              `${md(sp.it.day)}, and it isn't registered: fusing it leaves nothing ` +
              `to bring.</span>`,
          );
      }
      return;
    }
    if (g.k === "reg" || g.reg) {
      const c = mine(p).cost,
        y = g.k === "reg" ? g.y : c != null ? c : estCost(p),
        est = g.k === "reg" ? g.est : c == null;
      steps.push(`Summon ${pn(p)}${n ? " again" : ""} from the compendium.`);
      shop.push([p, { y, est, dlc: g.dlc, hi: g.hi, again: n > 0 }]);
      return;
    }
    steps.push(
      `<span class="lockwhy">This plan needs a second ${pn(p)}, and you ` +
        `only carry one. Register it first, or pick another plan.</span>`,
    );
  };
  let lvNeed = false;
  const lvLine = (X, n, ss) => {
    const o = mine(X),
      at = (o && o.lvl) || X.l,
      k = ss.map(esc).join(" and ");
    if (at < n) lvNeed = true;
    return o && !o.def
      ? at >= n
        ? `${pn(X)} is Lv ${at}, so it knows ${k}.`
        : `${pn(X)} is Lv ${at}${o.lvl ? "" : " unless you registered it higher"}: level it to ${n} so it learns ${k}.`
      : `Level ${pn(X)} to ${n} so it learns ${k}.`;
  };
  const lvSteps = (list) => {
    const m = new Map();
    for (const [X, n, s] of list) {
      if (!m.has(X)) m.set(X, { n: 0, s: [] });
      const e = m.get(X);
      e.n = Math.max(e.n, n);
      e.s.push(s);
    }
    for (const [X, e] of m) steps.push(lvLine(X, e.n, e.s));
  };
  /* each part fused first, in order: its ingredients, their levels, the fusion */
  for (const o of pl.sel)
    if (o.mode === "make") {
      missing.push(...getFirst(o.miss));
      for (const [Y, g] of [...o.held, ...o.summons]) use(Y, g);
      lvSteps(
        [...pl.cov]
          .filter(([, c]) => c.how === "via" && c.X === o.X && c.lv)
          .map(([s, c]) => [c.by, c.lv, s]),
      );
      const picks = [...pl.cov]
        .filter(([, c]) => c.how === "via" && c.X === o.X)
        .map(([s]) => s);
      steps.push(
        `Fuse ${o.rc.ings.map((p) => pn(p)).join(" + ")} into ${pn(o.X)}` +
          `${
            picks.length ? ` and pass on ${picks.map(esc).join(", ")}` : ""
          }.` +
          `${o.rc.differ || o.rc.cap || o.rc.dlcr ? " " + flags(o.rc) : ""}` +
          `${picks.length > 1 ? MULTI : ""}`,
      );
    }
  /* levelling a Persona goes right under the step that gets it */
  const lvAt = [...pl.cov].filter(([, c]) => c.how === "level"),
    lvDone = new Set();
  for (const o of pl.sel) {
    if (o.mode === "held" || o.mode === "reg") {
      use(o.X, o.g);
      const l = lvAt.filter(([, c]) => c.X === o.X);
      l.forEach((e) => lvDone.add(e));
      lvSteps(l.map(([s, c]) => [c.X, c.lv, s]));
    } else if (o.mode === "none") missing.push(...getFirst(o.miss));
  }
  lvSteps(lvAt.filter((e) => !lvDone.has(e)).map(([s, c]) => [c.X, c.lv, s]));
  const pick = [...pl.cov.keys()];
  steps.push(
    `Fuse ${rc.ings.map((p) => pn(p)).join(" + ")} into ${pn(T)}` +
      `${pick.length ? ` and pass on ${pick.map(esc).join(", ")}` : ""}.` +
      `${pick.length > 1 ? MULTI : ""}`,
  );
  const total = shop.reduce((t, [, g]) => t + g.y, 0),
    uniq = [...new Set(missing)];
  const learners = (s) =>
    COMP.personas
      .filter((p) => learnLv(p, s) != null && usable(p))
      .sort(
        (a, b) =>
          lvOk(learnLv(b, s)) - lvOk(learnLv(a, s)) ||
          learnLv(a, s) - learnLv(b, s),
      )
      .slice(0, 3)
      .map((p) => {
        const l = learnLv(p, s);
        return `${esc(p.n)} at ${l === p.l ? "base" : "Lv " + l}${lvOk(l) ? "" : ", above yours"}`;
      });
  const lost = (pl.lost || []).map((s) => {
    const l = learners(s);
    return `${esc(s)}${l.length ? ` (learned by ${l.join(", ")})` : ""}`;
  });
  return (
    `<li class="plan${pl.ok ? "" : " dim"}"><div class="plh"><b>${i + 1}` +
    `</b>${rc.ings.map((p) => pn(p, ownCls(p))).join(" + ")}` +
    `${rc.special ? ` <span class="kt">Special</span>` : ""}` +
    `${flags(rc)}
<span class="cov">${[
      pl.want ? `${pl.got}/${pl.want} skills` : "",
      pl.complete ? (lvNeed ? "ready after levelling" : "ready") : "",
    ]
      .filter(Boolean)
      .join(" · ")}` +
    `</span></div>
${pl.ok ? "" : `<p class="lockwhy">${esc(whyFor(rc.ings) || (pl.lockedT ? whySentence(T) : ""))}</p>`}
<ol>${steps.map((s) => `<li>${s}</li>`).join("")}</ol>
${lost.length ? `<p class="lead">Nothing in this plan passes on ${lost.join("; ")}.</p>` : ""}
${
  shop.length || uniq.length
    ? `<table class="shop"><tbody>` +
      `${shop
        .map(
          ([p, g]) =>
            `<tr><td>Summon ${esc(p.n)}` +
            `${g.back ? ` back for ${g.back}` : g.again ? " again" : ""}` +
            `${
              g.dlc
                ? ` <small>DLC, may be free the first time (one guide)</small>`
                : g.hi
                  ? ` <small>costs more at its registered level</small>`
                  : ""
            }` +
            `</td><td class="n">${g.hi ? "from " : ""}${yen(g.y)}` +
            `${g.est ? " est." : ""}</td></tr>`,
        )
        .join("")}
${uniq
  .map(
    (p) =>
      (cantGet(p)
        ? `<tr class="miss lk"><td>Can't get yet: ${pn(p)} <small>` +
          `${esc(cantGet(p))}</small></td>`
        : `<tr class="miss nr"><td>Not registered: ${pn(p)} <small>${missHow(p)}` +
          `</small></td>`) + `<td class="n">no price</td></tr>`,
  )
  .join("")}
${
  total
    ? `<tr class="tot"><td>Total${
        uniq.length ? " (plus what's missing)" : ""
      }` +
      `</td><td class="n">` +
      `${total && shop.some(([, g]) => g.hi) ? "from " : ""}${yen(total)}` +
      `${shop.some(([, g]) => g.est) ? " est." : ""}</td></tr>`
    : ""
}` +
      `</tbody></table>`
    : ""
}</li>`
  );
}

function renderFuse() {
  const el = document.getElementById("fuse");
  if (!el.dataset.built) {
    el.dataset.built = 1;
    el.innerHTML =
      `<h2>Fuse</h2><div id="fset"></div>
<section class="card" aria-labelledby="builder-heading">` +
      `<h3 id="builder-heading">Builder</h3><p class="lead">Pick a target, ` +
      `the skills you want on it, and a ` +
      `Persona to start from if you have one. Plans prefer what you carry ` +
      `and have registered, and can fuse an ingredient first to pass a ` +
      `skill on.</p>
<div class="bform"><label class="fld"><span>Target` +
      `</span><input data-ac="p" autocapitalize="off" spellcheck="false" ` +
      `id="bt" placeholder="Persona name" ` +
      `autocomplete="off"></label>
<label class="fld"><span>Start from</span>` +
      `<input data-ac="p" autocapitalize="off" spellcheck="false" id="bs" ` +
      `placeholder="Optional" ` +
      `autocomplete="off"></label>
<label class="fld"><span>Add a skill` +
      `</span><input data-ac="s" autocapitalize="off" spellcheck="false" ` +
      `id="bk" placeholder="Skill name" autocomplete="off">` +
      `</label></div>
<p class="why" id="bmsg" role="status" hidden></p><div ` +
      `class="bsk" id="bsk"></div><div id="bout" aria-live="polite">` +
      `</div></section>
<section class="card" aria-labelledby="calculator-heading">` +
      `<h3 id="calculator-heading">Calculator</h3><div ` +
      `class="bform"><label class="fld"><span>Persona A</span><input ` +
      `data-ac="p" autocapitalize="off" spellcheck="false" id="ca" ` +
      `placeholder="Persona name" autocomplete="off"></label><label ` +
      `class="fld"><span>Persona B</span><input data-ac="p" ` +
      `autocapitalize="off" spellcheck="false" id="cb" placeholder="Persona ` +
      `name" autocomplete="off"></label></div><p class="why" id="abmsg" ` +
      `role="status" hidden></p><div id="cout" ` +
      `aria-live="polite"></div>
<div class="bform"><label class="fld">` +
      `<span>Recipes for</span><input data-ac="p" autocapitalize="off" ` +
      `spellcheck="false" id="cm" placeholder="Persona name" ` +
      `autocomplete="off"></label></div><p class="why" id="cmsg" ` +
      `role="status" hidden></p><div id="mout" aria-live="polite"></div>` +
      `</section>`;
    const say = (id, t) => {
      const m = el.querySelector(id);
      m.textContent = t;
      m.hidden = !t;
    };
    /* names match without caring about case; an unknown name says so instead of vanishing */
    const look = (id) => {
      const inp = el.querySelector(id),
        v = inp.value.trim(),
        p = v ? findP(v) : null;
      if (p) inp.value = p.n;
      return { n: p ? p.n : "", m: v && !p ? `No Persona named "${v}".` : "" };
    };
    const pick = (id, msg) => {
      const r = look(id);
      say(msg, r.m);
      return r.n;
    };
    el.querySelector("#bt").addEventListener("change", () => {
      PT.plan.t = pick("#bt", "#bmsg");
      ptSave();
      renderBuild();
    });
    el.querySelector("#bs").addEventListener("change", () => {
      PT.plan.s = pick("#bs", "#bmsg");
      ptSave();
      renderBuild();
    });
    el.querySelector("#bk").addEventListener("change", (e) => {
      const v = e.target.value.trim(),
        s = findS(v);
      if (s && !PT.plan.sk.includes(s) && PT.plan.sk.length < 8) {
        PT.plan.sk.push(s);
        ptSave();
      }
      say(
        "#bmsg",
        v && !s
          ? `No skill named "${v}".`
          : s && PT.plan.sk.length >= 8 && !PT.plan.sk.includes(s)
            ? "Not added: 8 skills is the most a Persona holds (one source). Remove one first."
            : "",
      );
      e.target.value = "";
      renderBuild();
    });
    el.querySelector("#bsk").addEventListener("click", (e) => {
      const b = e.target.closest("[data-rm]");
      if (!b) return;
      PT.plan.sk = PT.plan.sk.filter((s) => s !== b.dataset.rm);
      ptSave();
      renderBuild();
    });
    for (const id of ["#ca", "#cb"])
      el.querySelector(id).addEventListener("change", () => {
        const a = look("#ca"),
          b = look("#cb");
        PT.calc.a = a.n;
        PT.calc.b = b.n;
        say("#abmsg", [a.m, b.m].filter(Boolean).join(" "));
        ptSave();
        renderCalc();
      });
    el.querySelector("#cm").addEventListener("change", () => {
      PT.calc.m = pick("#cm", "#cmsg");
      ptSave();
      renderCalc();
    });
    el.addEventListener("click", (e) => {
      const b = e.target.closest("[data-settarget]");
      if (!b) return;
      PT.plan.t = b.dataset.settarget;
      el.querySelector("#bt").value = PT.plan.t;
      ptSave();
      renderFuse();
    });
  }
  document.getElementById("fset").innerHTML = settingsHtml();
  /* a box he's typing in keeps what he typed when a repaint comes in */
  const setV = (id, v) => {
    const i = el.querySelector(id);
    if (i && i !== document.activeElement) i.value = v;
  };
  setV("#bt", PT.plan.t);
  setV("#bs", PT.plan.s);
  setV("#ca", PT.calc.a);
  setV("#cb", PT.calc.b);
  setV("#cm", PT.calc.m);
  renderBuild();
  renderCalc();
}

function renderCalc() {
  const el = document.getElementById("fuse");
  const A = CP[PT.calc.a],
    B = CP[PT.calc.b];
  let h = "";
  if (A && B) {
    const r = fuse(A, B, !!PT.opts.ignore),
      lockedOut = !PT.opts.ignore && COMP.chart[A.ai][B.ai] >= 0;
    h = r
      ? `<p class="calc">${pn(A)} + ${pn(B)} = ${pn(r.p)} <small>${r.p.a} · ` +
        `Lv ${r.p.l}${r.special ? " · special" : ""}</small>` +
        `${flags(r)}</p>${[r.p, A, B]
          .filter((p) => (!usable(p) && !dlcOff(p)) || dlcOff(p))
          .map((p) => `<p class="lockwhy">${esc(whySentence(p))}.</p>`)
          .join("")}`
      : A === B
        ? `<p class="lead">Pick two different Personas.</p>`
        : `<p class="lead">These two don't fuse into anything${lockedOut ? " you can get yet" : ""}.</p>`;
    if (r && r.differ)
      h += `<p class="unsure">Same-Arcana fusion: guides give different rules, so check this one in game.</p>`;
    if (r && r.cap)
      h +=
        `<p class="unsure">These two add up past the highest ${esc(r.p.a)} ` +
        `Persona. The fan data gives the highest one; no guide confirms it, so ` +
        `check in game.</p>`;
  }
  el.querySelector("#cout").innerHTML = h;
  const M = CP[PT.calc.m];
  if (M) {
    const { rs, lockedT } = recipesFor(M);
    const R = recipeRows(M, rs, 0, lockedT, usable);
    const n = lockedT && !PT.opts.locked ? recipesOf(M, true).length : 0;
    const why = !usable(M)
      ? `<p class="lockwhy">${esc(whySentence(M))}.` +
        `${
          n
            ? ` ${more(
                n,
                "recipe opens",
                "recipes open",
              )} once it's unlocked. Turn ` +
              `on "Show what I can't get yet" in Settings to see ` +
              `${n === 1 ? "it" : "them"}.`
            : ""
        }</p>`
      : "";
    el.querySelector("#mout").innerHTML =
      `${why}${
        R.html || !n
          ? `<ul class="rl">${
              R.html || "<li>No recipe you can use yet.</li>"
            }</ul>`
          : ""
      }` + `${flagNote(R.html)}${needLine(R.hidden, !!R.html)}`;
  } else el.querySelector("#mout").innerHTML = "";
}

function renderBuild() {
  const el = document.getElementById("fuse");
  const T = CP[PT.plan.t],
    S = CP[PT.plan.s],
    want = PT.plan.sk;
  el.querySelector("#bsk").innerHTML = want
    .map(
      (s) =>
        `<button type="button" class="skc" data-rm="${esc(s)}" ` +
        `aria-label="Remove ${esc(s)}">${esc(s)} <small>` +
        `${ELN[(SK[s] || [])[0]] || ""}</small> ×</button>`,
    )
    .join("");
  const out = el.querySelector("#bout");
  if (!T && !want.length) {
    out.innerHTML = S
      ? `<p class="lead">See what ${pn(S)} can become on its page, or add a target or skills.</p>`
      : "";
    return;
  }
  if (!T) {
    /* skills only: who learns them, and which targets can hold them all */
    const learners = want
      .map((s) => {
        const ls = COMP.personas
          .filter((p) => learnLv(p, s) != null && shown(p))
          .sort((a, b) => learnLv(a, s) - learnLv(b, s));
        return (
          `<li><span class="res"><b>${esc(s)}</b> <small>` +
          `${ELN[(SK[s] || [])[0]] || ""}` +
          `${
            SK[s] && !SK[s][3] ? " · not passed on" : ""
          }</small></span><span ` +
          `class="with">${
            ls
              .slice(0, 10)
              .map(
                (p) =>
                  `${pn(p, ownCls(p))} <small>${learnLv(p, s) === p.l ? "at base" : "Lv " + learnLv(p, s)}</small>`,
              )
              .join(", ") || "Nobody you can get yet."
          }${ls.length > 10 ? ` <small>and ${ls.length - 10} more</small>` : ""}</span></li>`
        );
      })
      .join("");
    const fits = COMP.personas
      .filter(
        (p) =>
          shown(p) &&
          want.every((s) => learnLv(p, s) != null || canInherit(p, s).ok),
      )
      .map((p) => ({ p, n: want.filter((s) => learnLv(p, s) != null).length }))
      .sort((a, b) => usable(b.p) - usable(a.p) || b.n - a.n || b.p.l - a.p.l)
      .slice(0, 12);
    out.innerHTML =
      `<h4>Who learns them</h4><ul class="bl">${learners}</ul><h4>Targets ` +
      `that can hold all of them</h4><ul class="rl">` +
      `${
        fits
          .map(
            ({ p, n }) =>
              `<li class="${usable(p) ? "" : "dim"}">${pn(p)} <small>${p.a} · Lv ` +
              `${p.l}${n ? ` · learns ${n} itself` : ""}</small> <button ` +
              `type="button" class="sm" data-settarget="${esc(p.n)}" ` +
              `aria-label="Plan ${esc(p.n)}">Plan</button></li>`,
          )
          .join("") || "<li>None you can get yet.</li>"
      }</ul>`;
    return;
  }
  const B = buildPlans(T, want, S);
  let h = "";
  if (B.tooHigh && statusOf(T).s !== "lock")
    h +=
      `<p class="lockwhy">You need to be Lv ${T.l} to fuse ${esc(T.n)}.` +
      `${
        B.plans.length
          ? " The plans below work once you are."
          : ` Turn on "Plan past my progress" in Settings to plan anyway.`
      }</p>`;
  if (!usable(T) && statusOf(T).s === "lock") {
    const lk = statusOf(T).lk;
    h +=
      `<p class="lockwhy">${esc(whySentence(T))}.` +
      `${
        dlcOff(T)
          ? " Mark the pack as owned in Settings."
          : lk.req
            ? ` <button type="button" class="sm" data-reqdone="${lk.req}">I've done ` +
              `this request</button>`
            : ` Turn on "Plan past my progress" in Settings to plan anyway.`
      }</p>`;
  }
  if (T.k === "d")
    h +=
      `<p class="lead">${esc(T.n)} can also be summoned from the ` +
      `compendium, with no level ` +
      `needed${
        dlcOwned(T) && !mine(T)
          ? `, for ${yen(estCost(T))} est. <span class="unsure">One guide ` +
            `(Siliconera) says the first summon is free.</span>`
          : "."
      }</p>`;
  {
    const base = B.nat.filter(([, l]) => l === T.l),
      lat = B.nat.filter(([, l]) => l !== T.l);
    if (base.length)
      h += `<p class="lead">${esc(T.n)} has ${base.map(([s]) => esc(s)).join(", ")} from the start.</p>`;
    if (lat.length)
      h += `<p class="lead">${esc(T.n)} learns ${lat.map(([s, l]) => `${esc(s)} at Lv ${l}`).join(", ")} itself.</p>`;
  }
  {
    const o = mine(T) || {};
    if (o.reg && !o.held)
      h +=
        `<p class="lead">${esc(T.n)} is in your compendium: summon it for ` +
        `${yen(o.cost != null ? o.cost : estCost(T))}` +
        `${o.cost == null ? " est." : "."} Fuse a new one only for other ` +
        `skills.</p>`;
  }
  if ((mine(T) || {}).held)
    h +=
      `<p class="unsure">You carry ${esc(T.n)} now. In the series you can't ` +
      `hold two of the same Persona, so you'd fuse it away first; no P3R ` +
      `guide here confirms it.</p>`;
  if (B.blocked.length)
    h += `<p class="why">${B.blocked.map(([s, w]) => `${esc(s)}: ${esc(w)}`).join(". ")}.</p>`;
  const innate = T.sk.filter(([s, l]) => !l).length;
  if (B.inh.length) {
    h +=
      `<p class="lead">To pass on: ${B.inh.map(esc).join(", ")}. ${esc(T.n)}` +
      ` starts with ${more(innate, "skill", "skills")}. <span ` +
      `class="unsure">One source says 8 is the most. How many skills one ` +
      `fusion passes on isn't confirmed; see Where sources differ in the <a ` +
      `href="#diffs">Guide</a>.</span></p>`;
  }
  if (S && !B.plans.some((p) => p.start))
    h +=
      `<p class="lead">No recipe for ${esc(T.n)} uses ${esc(S.n)}, directly ` +
      `or one fusion back. ${pn(S)}'s page shows what it can become.</p>`;
  const top = B.plans.slice(0, 6);
  for (const pl of top) {
    pl.want = B.inh.length;
    pl.lockedT = B.lockedT;
    pl.lost = B.inh.filter((s) => !pl.cov.has(s));
  }
  const ph = top.map((pl, i) => planHtml(T, pl, i, S)).join("");
  h += top.length
    ? `<ol class="plans">${ph}</ol>` +
      `${
        /<sup class="flag">/.test(ph)
          ? `<p class="lead"><sup class="flag">?</sup> Passing on more than one ` +
            `skill at once isn't confirmed for every level; check in game.</p>`
          : ""
      }` +
      `${
        /class="miss nr"/.test(ph)
          ? `<p class="lead">Have one marked "Not registered" already? Mark it ` +
            `registered on its page.</p>`
          : ""
      }`
    : `<p class="lead">No recipe you can use ` +
      `yet${
        B.skipped
          ? `: ${more(
              B.skipped,
              "recipe needs",
              "recipes need",
            )} Personas you ` +
            `can't get yet. Turn on "Show what I can't get yet" in Settings to see ` +
            `${B.skipped === 1 ? "it" : "them"}`
          : ""
      }.</p>`;
  const rest = B.plans.length - top.length;
  if (rest > 0)
    h +=
      `<p class="lead">${more(
        rest,
        "more recipe ranks",
        "more recipes rank",
      )}` + ` lower. Every recipe is on ${pn(T)}'s page.</p>`;
  out.innerHTML = h;
}

/* the views repaint after checkoffs, level or playthrough changes; paint() refreshes locks first */
function paintComp() {
  const h = decodeURIComponent(location.hash.slice(1));
  /* a repaint replaces the controls; put focus back on the one he was using */
  const a = document.activeElement;
  let sel = null;
  if (a && a !== document.body) {
    if (a.id) sel = "#" + CSS.escape(a.id);
    else
      for (const k of [
        "data-opt",
        "data-own",
        "data-sk",
        "data-pack",
        "data-req",
        "data-pt",
        "data-lreg",
        "data-lheld",
      ])
        if (a.hasAttribute(k)) {
          sel = `[${k}="${CSS.escape(a.getAttribute(k))}"]`;
          break;
        }
  }
  if (!document.getElementById("personas").hidden) renderPersonas();
  if (!document.getElementById("persona").hidden && h.startsWith("p/"))
    renderPersona(h.slice(2));
  if (!document.getElementById("fuse").hidden) renderFuse();
  if (sel && !document.contains(a)) {
    const v =
      document.querySelector(`main section:not([hidden]) ${sel}`) ||
      document.querySelector(`#setpanel ${sel}`);
    if (v) v.focus({ preventScroll: true });
  }
  if (acIn && !acIn.isConnected) acClose();
}
function compEvents() {
  acInit();
  for (const m of [
    document.querySelector("main"),
    document.getElementById("setpanel"),
  ]) {
    m.addEventListener("change", (e) => {
      const t = e.target;
      if (t.dataset.opt) {
        PT.opts[t.dataset.opt] = t.checked;
        ptSave();
        paint();
        return;
      }
      if (t.dataset.pack) {
        PT.dlc[t.dataset.pack] = t.checked;
        ptSave();
        paint();
        return;
      }
      if (t.dataset.req) {
        const n = +t.dataset.req;
        PT.req = PT.req.filter((x) => x !== n);
        if (t.checked) PT.req.push(n);
        ptSave();
        paint();
        return;
      }
      if (t.dataset.pt === "month" || t.dataset.pt === "day") {
        const box = t.closest(".dsel");
        PT.dateK = dateFrom(
          +box.querySelector('[data-pt="month"]').value,
          +box.querySelector('[data-pt="day"]').value,
        );
        ptSave();
        paint();
        return;
      }
      /* the Registered column on the Personas list: a whole Arcana in one pass */
      if (t.dataset.lreg) {
        setOwn(t.dataset.lreg, { reg: t.checked });
        paint();
        return;
      }
      if (t.dataset.lheld) {
        setOwn(t.dataset.lheld, { held: t.checked });
        paint();
        return;
      }
      const own = t.closest(".own");
      if (!own) return;
      const n = own.dataset.n;
      if (t.dataset.own === "reg" || t.dataset.own === "held") {
        const on = t.checked;
        leaveBox(t);
        setOwn(n, { [t.dataset.own]: on });
        paint();
        return;
      }
      /* level, cost and skill fields save without redrawing, so typing moves on to the next field */
      OWN_DIRTY = true;
      const P = CP[n],
        o = mine(P) || {},
        msg = own.querySelector("[data-ownmsg]"),
        say = (x) => {
          if (msg) {
            msg.textContent = x;
            msg.hidden = !x;
            msg.classList.toggle("ok", /Saved/.test(x));
          }
        };
      const head = () => {
        const hb = document.querySelector(
          ".phh [data-gomy],.phh [data-addreg]",
        );
        if (hb) hb.outerHTML = mineBtn(P);
      };
      /* a value it can't use is cleared and says why; only a usable one registers the Persona */
      if (t.dataset.own) {
        const raw = t.value.trim(),
          v = Math.round(+raw),
          lv = t.dataset.own === "lvl",
          bad = !!(t.validity && t.validity.badInput),
          k = t.dataset.own;
        const good =
          !bad && raw !== "" && (lv ? v >= P.l && v <= 99 : v >= 0 && v < 1e7);
        if (good)
          setOwn(n, { [k]: v, ...(o.reg || o.held ? {} : { reg: true }) });
        else if (raw === "" && !bad) {
          if (PT.own[n]) setOwn(n, { [k]: null });
        } else t.value = o[k] != null ? o[k] : "";
        say(
          bad || (raw !== "" && !good)
            ? lv
              ? v >= 1 && v < P.l
                ? `That's below ${n}'s base level, ${P.l}.`
                : `Level runs from ${P.l}, its base level, to 99.`
              : "Cost has to be a whole number of yen, under 10,000,000."
            : good || raw === ""
              ? "Saved"
              : "",
        );
        head();
      } else if (t.dataset.sk) {
        const sk = (o.sk || []).slice();
        while (sk.length < 8) sk.push("");
        const v = t.value.trim(),
          sn = findS(v);
        if (v && !sn) {
          t.value = (o.sk || [])[+t.dataset.sk] || "";
          say(`No skill named "${v}".`);
          return;
        }
        if (sn && !P.sk.some(([s]) => s === sn)) {
          const c = canInherit(P, sn);
          if (!c.ok) {
            sk[+t.dataset.sk] = sn;
            t.value = sn;
            setOwn(n, { sk, ...(o.reg || o.held ? {} : { reg: true }) });
            say(
              `${c.why.startsWith(n) ? c.why : `${sn} can't be passed on by fusion`}. Saved as taught by a skill card.`,
            );
            head();
            return;
          }
        }
        say("Saved");
        sk[+t.dataset.sk] = sn || "";
        t.value = sn || "";
        if (sn || PT.own[n])
          setOwn(n, {
            sk: sk.some(Boolean) ? sk : [],
            ...(o.reg || o.held ? {} : { reg: true }),
          });
        head();
      }
      const chk = own.querySelector('[data-own="reg"]');
      if (chk) chk.checked = !!(mine(CP[n]) || {}).reg;
    });
    m.addEventListener("click", (e) => {
      const t = e.target.closest("[data-plan],[data-make]");
      if (!t) return;
      const put = (id, v) => {
        const i = document.getElementById(id);
        if (i) i.value = v;
      };
      if (t.dataset.plan) {
        PT.plan.t = t.dataset.plan;
        put("bt", PT.plan.t);
        ptSave();
      } else if (t.dataset.make) {
        PT.calc.m = t.dataset.make;
        put("cm", PT.calc.m);
        ptSave();
      }
    });
  }
  /* an Elizabeth request he has handed in, marked from the Persona it unlocks */
  document.querySelector("main").addEventListener("click", (e) => {
    const t = e.target.closest("[data-reqdone]");
    if (!t) return;
    const n = +t.dataset.reqdone;
    if (!PT.req.includes(n)) PT.req.push(n);
    ptSave();
    refreshLocks();
    paint();
  });
  document.querySelector("main").addEventListener("click", (e) => {
    const t = e.target.closest("[data-addreg],[data-gomy]");
    if (!t) return;
    if (t.dataset.addreg) {
      setOwn(t.dataset.addreg, { reg: true, held: true });
      paint();
    }
    const c = document.getElementById("mycopy");
    if (!c) return;
    c.scrollIntoView({ block: "start" });
    const f = c.querySelector('[data-own="reg"]');
    if (f) f.focus({ preventScroll: true });
  });
  /* a name box selects its old value on focus, so a new lookup starts by typing */
  document.addEventListener("focusin", (e) => {
    const t = e.target;
    if (
      t.matches &&
      t.matches(
        'input[data-ac],#lvl,input[data-own="lvl"],input[data-own="cost"]',
      ) &&
      t.value
    )
      setTimeout(() => {
        try {
          t.select();
        } catch (x) {}
      }, 0);
  });
}

/* ---------- type-ahead for Persona and skill boxes (a datalist doesn't work well on iPhone and iPad) ---------- */
const acNorm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
function pNames() {
  return COMP.personas.map((p) => p.n);
}
function acItems(kind, q) {
  const n = acNorm(q);
  if (!n) return [];
  const src =
    kind === "p"
      ? COMP.personas.map((p) => ({ v: p.n, p }))
      : Object.keys(SK).map((s) => ({ v: s }));
  const sc = (x) => {
    const v = acNorm(x.v);
    if (v === n) return -1;
    if (v.startsWith(n)) return 0;
    if (
      x.v
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .some((w) => w.startsWith(n))
    )
      return 1;
    return v.includes(n) ? 2 : 9;
  };
  return src
    .map((x) => ({ ...x, s: sc(x) }))
    .filter((x) => x.s < 9)
    .sort(
      (a, b) =>
        a.s - b.s ||
        (a.p && b.p
          ? a.p.l - b.p.l
          : (parseInt((SK[a.v] || [])[1]) || 0) -
            (parseInt((SK[b.v] || [])[1]) || 0)) ||
        a.v.localeCompare(b.v),
    )
    .slice(0, 8);
}
let acl = null,
  acIn = null,
  acI = -1,
  acRows = [],
  acPress = false;
function acOpen() {
  return !!acl && !acl.hidden;
}
function acClose() {
  if (!acl) return;
  acl.hidden = true;
  acRows = [];
  acI = -1;
  if (acIn) {
    acIn.setAttribute("aria-expanded", "false");
    acIn.removeAttribute("aria-activedescendant");
  }
}
/* against the visible part of the screen, so the iPhone and iPad keyboard never covers the list */
function acPlace() {
  if (!acIn) return;
  const r = acIn.getBoundingClientRect(),
    vv = window.visualViewport,
    vt = vv ? vv.offsetTop : 0,
    vh = vv ? vv.height : innerHeight;
  const below = vt + vh - r.bottom - 8,
    above = r.top - vt - 8,
    up = below < 220 && above > below,
    mh = Math.max(120, up ? above : below);
  acl.style.left =
    Math.max(8, Math.min(r.left, innerWidth - Math.max(r.width, 260) - 8)) +
    "px";
  acl.style.width = Math.max(r.width, 260) + "px";
  acl.style.maxHeight = mh + "px";
  acl.style.bottom = "";
  acl.style.top =
    (up
      ? Math.max(vt + 4, r.top - 4 - Math.min(acl.scrollHeight, mh))
      : r.bottom + 4) + "px";
}
function acShow(inp) {
  acIn = inp;
  acRows = acItems(inp.dataset.ac, inp.value);
  acI = -1;
  if (!acRows.length) {
    acClose();
    return;
  }
  const own = inp.dataset.sk != null && inp.closest(".own"),
    T = own ? CP[own.dataset.n] : null;
  acl.innerHTML = acRows
    .map((x, i) => {
      if (x.p) {
        const A = ARC[x.p.a];
        return (
          `<li role="option" id="acl-${i}" style="--c:${A.c}"><b>${esc(x.v)}</b>` +
          `<small>${esc(x.p.a)} · Lv ${x.p.l}` +
          `${usable(x.p) ? "" : " · can't get yet"}</small></li>`
        );
      }
      const d = SK[x.v] || [],
        no = T && !T.sk.some(([s]) => s === x.v) && !canInherit(T, x.v).ok;
      return (
        `<li role="option" id="acl-${i}"><b>${esc(x.v)}</b><small>` +
        `${esc(
          [ELN[d[0]], d[1], no && `${T.n} can't inherit it`]
            .filter(Boolean)
            .join(" · "),
        )}` +
        `</small></li>`
      );
    })
    .join("");
  acl.hidden = false;
  inp.setAttribute("aria-expanded", "true");
  acMark(0);
  acPlace();
}
function acMark(i) {
  acI = i;
  for (const [k, li] of [...acl.children].entries())
    li.setAttribute("aria-selected", k === i ? "true" : "false");
  if (i >= 0) {
    acIn.setAttribute("aria-activedescendant", "acl-" + i);
    acl.children[i].scrollIntoView({ block: "nearest" });
  } else acIn.removeAttribute("aria-activedescendant");
}
function acPick(i) {
  const x = acRows[i],
    inp = acIn;
  if (!x || !inp) return;
  inp.value = x.v;
  acClose();
  inp.dispatchEvent(new Event("change", { bubbles: true }));
}
function acInit() {
  acl = document.createElement("ul");
  acl.id = "acl";
  acl.setAttribute("role", "listbox");
  acl.hidden = true;
  document.body.appendChild(acl);
  document.addEventListener("focusin", (e) => {
    const t = e.target;
    if (t.dataset && t.dataset.ac && !t.hasAttribute("role")) {
      t.setAttribute("role", "combobox");
      t.setAttribute("aria-autocomplete", "list");
      t.setAttribute("aria-controls", "acl");
      t.setAttribute("aria-expanded", "false");
      t.setAttribute("autocomplete", "off");
    }
  });
  document.addEventListener("input", (e) => {
    const t = e.target;
    if (t.dataset && t.dataset.ac) acShow(t);
  });
  document.addEventListener(
    "keydown",
    (e) => {
      const t = e.target;
      if (!(t.dataset && t.dataset.ac) || !acOpen() || t !== acIn) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        acMark(Math.min(acRows.length - 1, acI + 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        acMark(Math.max(-1, acI - 1));
      } else if (e.key === "Enter") {
        e.preventDefault();
        acPick(Math.max(0, acI));
      } else if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        acClose();
      }
    },
    true,
  );
  document.addEventListener("focusout", (e) => {
    if (e.target === acIn)
      setTimeout(() => {
        if (!acPress && document.activeElement !== acIn) acClose();
      }, 120);
  });
  acl.addEventListener("pointerdown", (e) => {
    acPress = true;
    e.preventDefault();
  });
  acl.addEventListener("click", (e) => {
    acPress = false;
    const li = e.target.closest("li");
    if (li) acPick(+li.id.slice(4));
  });
  document.addEventListener("pointerup", () =>
    setTimeout(() => {
      acPress = false;
    }, 0),
  );
  window.addEventListener(
    "scroll",
    () => {
      if (acOpen()) acPlace();
    },
    { passive: true },
  );
  if (window.visualViewport)
    for (const ev of ["resize", "scroll"])
      visualViewport.addEventListener(ev, () => {
        if (acOpen()) acPlace();
      });
}


        /* ---------- schedule render ---------- */
        for (const it of order) {
          const ps = personaStep(it.t);
          if (ps) it.ps = ps;
        }
        /* a Have card also lists the bases its time slot's fusions need that
           no earlier line gives him */
        {
          const given = new Set();
          for (const it of order) {
            const ps = it.ps;
            if (!ps) continue;
            const have = order.find(
              (x) =>
                x.day === it.day &&
                x.slot === it.slot &&
                x.ps &&
                x.ps.verb === "Have",
            );
            if (have)
              ps.recs.forEach((rec, j) => {
                for (const y of rec || [])
                  if (!given.has(y) && !ps.ns.slice(0, j).includes(y)) {
                    have.ps.ns.push(y);
                    have.ps.recs.push(null);
                    given.add(y);
                  }
              });
            for (const n of ps.ns) given.add(n);
          }
        }
        /* the walkthrough's own Persona route: lines where it has him get, fuse away or summon a Persona.
   Each event: ix (order, with fractions inside one line), kind have / fuse /
   summon / used, the line, and the sub-box */
        const ROUTE = new Map();
        {
          const ev = (n, e) => {
            if (!CP[n]) return;
            if (!ROUTE.has(n)) ROUTE.set(n, []);
            ROUTE.get(n).push(e);
          };
          for (const it of order) {
            const ps = it.ps;
            if (!ps) continue;
            ps.ns.forEach((n, j) => {
              const x = it.ix + j * 0.01,
                rec = ps.recs[j];
              if (rec)
                for (const y of rec) ev(y, { ix: x, kind: "used", it, j });
              ev(n, {
                ix: x + 0.001,
                kind:
                  ps.verb === "Have"
                    ? "have"
                    : ps.verb === "Fuse"
                      ? "fuse"
                      : "summon",
                rec,
                it,
                j,
              });
            });
          }
        }
        const stepDone = (it, j) =>
          state.done.has(it.id) || state.done.has(`${it.id}~${j}`);
        /* a route Persona on hand just before order index ix. Once he has
           checked off the line that gets it, his own carried mark decides */
        function routeHas(n, ix) {
          let got = null;
          for (const e of ROUTE.get(n) || []) {
            if (e.ix >= ix) break;
            got = e.kind === "used" ? null : e;
          }
          return got && !stepDone(got.it, got.j) && !lockOf(n) ? got : null;
        }
        function routeAt(a, ix) {
          let best = null;
          for (const n of ROUTE.keys()) {
            if (CP[n].a !== a) continue;
            const e = routeHas(n, ix);
            if (e && (!best || e.ix > best.e.ix)) best = { p: CP[n], e };
          }
          return best;
        }
        /* what the checked-off schedule lines give him, replayed in order: a
           line that gets, fuses or summons a Persona puts it in hand
   and counts it registered (the schedule summons them back later); a fusion line uses up its ingredients */
        var ROWN = null,
          ROUTE_READY = true;
        function ROUTE_OWN(n) {
          if (!ROUTE_READY) return null;
          if (!ROWN) routeOwnCompute();
          const r = ROWN.get(n);
          return r && (r.reg || r.held) ? r : null;
        }
        function routeOwnCompute() {
          const evs = [];
          for (const [n, es] of ROUTE)
            for (const e of es) if (stepDone(e.it, e.j)) evs.push([n, e]);
          evs.sort((x, y) => x[1].ix - y[1].ix);
          const m = new Map();
          for (const [n, e] of evs) {
            const r = m.get(n) || {
              reg: false,
              held: false,
              route: 1,
              day: e.it.day,
            };
            /* an ingredient he fuses away was his, and the walkthrough registers what it fuses */
            if (e.kind === "used") {
              r.held = false;
              r.reg = true;
            } else {
              r.held = true;
              r.reg = true;
            }
            r.day = e.it.day;
            m.set(n, r);
          }
          ROWN = m;
          /* a carried mark set aside because the replay said the same comes
             back once the replay no longer has that Persona */
          for (const n in PT.tr)
            if (!m.has(n)) {
              const o = PT.own[n] || (PT.own[n] = {});
              if (!("held" in o)) o.held = PT.tr[n];
              delete PT.tr[n];
              OWN_TRIM = true;
            }
          /* his carried marks that now say the same as the replay add nothing:
             drop them, so later lines keep moving them.
     A registered mark stays: registering is his record, whatever the schedule lines say */
          for (const n in PT.own) {
            const o = PT.own[n],
              b = baseOwn(n);
            let ch = false;
            if ("held" in o && !!o.held === !!(b && b.held)) {
              if (b && b.route) PT.tr[n] = !!o.held;
              delete o.held;
              ch = true;
            }
            if (o.reg === false && !(b && b.reg)) {
              delete o.reg;
              ch = true;
            }
            if (
              ch &&
              !Object.keys(o).filter(
                (k) => o[k] != null && !(Array.isArray(o[k]) && !o[k].length),
              ).length
            )
              delete PT.own[n];
            if (ch) OWN_TRIM = true;
          }
        }
        var OWN_TRIM = false;
        /* a fusion line he checks off uses up its ingredients, including ones
           he marked carried himself; unchecking it gives them back */
        function useUp(it, j) {
          const rec = it.ps && it.ps.recs[j];
          if (!rec) return false;
          const got = [];
          for (const y of rec) {
            const o = PT.own[y];
            if (o && o.held) {
              delete o.held;
              got.push(y);
            }
          }
          if (got.length) PT.cl[`${it.id}~${j}`] = got;
          return got.length > 0;
        }
        function unUse(it, j) {
          const k = `${it.id}~${j}`,
            got = PT.cl[k];
          if (!got) return false;
          delete PT.cl[k];
          for (const y of got)
            PT.own[y] = Object.assign(PT.own[y] || {}, { held: true });
          return true;
        }
        /* a fusion line he hasn't checked off yet that uses n up before order index ix */
        const routeUses = (n, ix) =>
          (ROUTE.get(n) || []).some(
            (e) => e.kind === "used" && e.ix < ix && !stepDone(e.it, e.j),
          );
        /* the Persona to recipe for the Persona page: the schedule's fusion of it, if any */
        function SCHED_REC(p) {
          const e = (ROUTE.get(p.n) || []).find((e) => e.kind === "fuse");
          return e ? { rec: e.rec, day: e.it.day } : null;
        }
        /* one plan per window of Social Link days (Dark Hour to Dark Hour),
           shared by the schedule chips, the Dark Hour box and Next Social
           Links.
   A fusion recipe avoids the other picks, route Personas the schedule still
   needs, and anything he only carries once that an earlier fusion uses */
        function planWindow(items, prev) {
          const out = new Map(),
            picks = [];
          prev = prev || {
            gone: new Set(),
            hand: new Set(),
            regd: new Set(),
            src: new Map(),
          };
          if (!items.length) return { out, picks, end: prev };
          /* route Personas the schedule has on hand now, or still fuses away later: keep them out of other fusions */
          const ix0 = items[0].ix,
            keep = new Set(
              [...ROUTE.keys()].filter(
                (n) =>
                  routeHas(n, ix0) ||
                  (ROUTE.get(n) || []).some(
                    (e) =>
                      e.kind === "used" && e.ix >= ix0 && !stepDone(e.it, e.j),
                  ),
              ),
            );
          const first = new Map();
          for (const it of items) if (!first.has(it.c.a)) first.set(it.c.a, it);
          /* the window before this one may have fused away a Persona he carries now, or left him carrying a new one */
          /* registered, by his own mark or because an earlier row of the plan has him register it */
          const regd = new Set(prev.regd),
            isReg = (z) => (mine(z) || {}).reg || regd.has(z.n),
            src = new Map(prev.src);
          const regPick = (p) => {
            const o = mine(p) || {};
            return {
              p,
              how: "reg",
              y: o.cost != null ? o.cost : estCost(p),
              est: o.cost == null,
            };
          };
          const pick0 = (a, Ld, ix) => {
            for (const n of prev.hand) {
              const p = CP[n];
              if (p && p.a === a && p.l <= Ld && !routeUses(n, ix))
                return { p, how: "held", from: src.get(n) };
            }
            let b = bringPick(a, Ld, null, ix);
            if (b && b.how === "held" && prev.gone.has(b.p.n))
              b = isReg(b.p)
                ? regPick(b.p)
                : bringPick(a, Ld, new Set(prev.gone), ix);
            /* a fusion pick fused away earlier but registered by the plan: summon it */
            else if (
              b &&
              b.how === "fuse" &&
              prev.gone.has(b.p.n) &&
              regd.has(b.p.n)
            )
              b = regPick(b.p);
            return b;
          };
          for (const [a, it] of first) {
            const Ld = lvAt(it.day.k);
            picks.push({ a, it, Ld, b0: pick0(a, Ld, it.ix) });
          }
          const names = new Set([
              ...keep,
              ...picks.filter((x) => x.b0).map((x) => x.b0.p.n),
            ]),
            spent = new Set(prev.gone),
            hand = new Set(prev.hand),
            back = new Map();
          const cost = (y) => {
            const o = mine(y) || {};
            return {
              n: y.n,
              y: o.cost != null ? o.cost : estCost(y),
              est: o.cost == null,
            };
          };
          /* the last day in this window that needs each Arcana's pick */
          const lastA = new Map();
          for (const it of items) lastA.set(it.c.a, it);
          const lastOf = (n) => {
            if (keep.has(n)) return null;
            const p = picks.find(
              (z) => (z.b || z.b0) && (z.b || z.b0).p.n === n,
            );
            return p ? lastA.get(p.a) : null;
          };
          /* a missing ingredient he can fuse first from Personas he has with him */
          /* another row still needs z after this one */
          const needLater = (z, x) => {
            if (!names.has(z.n) || z.n === x.b.p.n) return false;
            const l = lastOf(z.n);
            return !(l && l.ix < x.it.ix);
          };
          /* a missing ingredient he can fuse first from Personas he has with
             him; one another row needs is fine if registered
     (summoned back after), though a recipe without one comes first */
          const makeFirst = (y, x) => {
            const ok = (z, loose) => {
              const o = mine(z) || {},
                r = isReg(z);
              return (
                usable(z) &&
                z.n !== x.b.p.n &&
                (loose ? !needLater(z, x) || r : !names.has(z.n)) &&
                (r || !x.b.rc.ings.includes(z)) &&
                (hand.has(z.n) || (!spent.has(z.n) && o.held) || r)
              );
            };
            for (const loose of [false, true])
              for (const rc of recipesOf(y))
                if (rc.ings.every((z) => ok(z, loose))) return rc.ings;
            return null;
          };
          for (const x of picks) {
            x.clash = [];
            x.lack = [];
            x.first = [];
            x.again = [];
            x.uses = [];
            x.pre = [];
            x.mid = [];
            x.regPre = [];
            if (!x.b0) {
              x.b = null;
              continue;
            }
            /* an earlier row of this window got it for him: he has it with him, or registered it and summons it */
            if (x.b0.how === "fuse") {
              const n = x.b0.p.n;
              if (hand.has(n))
                x.b0 = { p: x.b0.p, how: "held", from: src.get(n) };
              else if (regd.has(n)) x.b0 = regPick(x.b0.p);
            }
            const avoid = new Set([...names, ...spent]);
            avoid.delete(x.b0.p.n);
            x.avoid = avoid;
            const S0 = [
              new Set(spent),
              new Set(hand),
              new Map(back),
              new Set(regd),
              new Map(src),
            ];
            x.b =
              x.b0.how === "fuse" ? bringPick(x.a, x.Ld, avoid, x.it.ix) : x.b0;
            if (!x.b) continue;
            /* a pick he'd summon: once is enough. An earlier row may already summon it back after a fusion */
            if (x.b.how === "reg") {
              if (back.has(x.b.p.n)) x.backBy = back.get(x.b.p.n);
              hand.add(x.b.p.n);
              src.set(x.b.p.n, { it: x.it });
              continue;
            }
            if (x.b.how === "held" && !x.b.from && !hand.has(x.b.p.n))
              src.delete(x.b.p.n);
            /* the pick may change once others are avoided: protect the one it settled on instead */
            if (x.b.p !== x.b0.p) {
              names.delete(x.b0.p.n);
              names.add(x.b.p.n);
            }
            /* ingredients he has to make go first, so a registered one they
               also use is summoned again before the last fusion */
            const mk = (y) => {
              const o = mine(y) || {};
              return (
                !isReg(y) &&
                !o.held &&
                !hand.has(y.n) &&
                !routeHas(y.n, x.it.ix)
              );
            };
            const needBack = new Set();
            const ings =
              x.b.how === "fuse" && x.b.rc
                ? x.b.rc.ings.slice().sort((p, q) => mk(q) - mk(p))
                : [];
            for (const y of ings) {
              const o = mine(y) || {},
                gone = spent.has(y.n);
              let later = names.has(y.n) && y.n !== x.b.p.n;
              /* a pick whose hangouts here all come before this one: fuse after them, no second copy needed */
              if (later) {
                const l = lastOf(y.n);
                if (l && l.ix < x.it.ix) {
                  later = false;
                  if (!gone || hand.has(y.n))
                    x.after = !x.after || l.ix > x.after.ix ? l : x.after;
                }
              }
              const inHand =
                hand.has(y.n) ||
                (!gone && (o.held || !!routeHas(y.n, x.it.ix)));
              if (!isReg(y)) {
                /* one he doesn't have: fuse it first from what he has, or the row waits for it */
                if (!inHand) {
                  let mf;
                  if (getIng(y).k === "none" && (mf = makeFirst(y, x))) {
                    const q = { n: y.n, I: mf, before: [] };
                    x.pre.push(q);
                    /* made here and another row's pick: register it once made, so that row can summon it */
                    if (later) {
                      x.regPre.push(y.n);
                      regd.add(y.n);
                    }
                    spent.add(y.n);
                    for (const z of mf) {
                      const oz = mine(z) || {},
                        zr = isReg(z),
                        zin = hand.has(z.n) || (!spent.has(z.n) && oz.held);
                      /* the copy another row brings, used once that row's hangouts are over */
                      if (
                        zin &&
                        names.has(z.n) &&
                        z.n !== x.b.p.n &&
                        !needLater(z, x)
                      ) {
                        const l = lastOf(z.n);
                        if (l && (!x.after || l.ix > x.after.ix)) x.after = l;
                      }
                      if (!zr) {
                        x.uses.push(z.n);
                        regd.add(z.n);
                      }
                      /* an earlier fusion in this chain used it up: summon it back just before this one */
                      else if (!zin)
                        (x.pre.length > 1 &&
                        x.pre.slice(0, -1).some((o) => o.I.includes(z))
                          ? q.before
                          : x.first
                        ).push(cost(z));
                      if (zr && needLater(z, x)) needBack.add(z);
                      spent.add(z.n);
                      hand.delete(z.n);
                    }
                  } else x.lack.push(y.n);
                  continue;
                }
                /* in hand: register it before fusing it away; if another row needs it later, summon it back after */
                if (later || gone || o.held || hand.has(y.n)) {
                  x.uses.push(y.n);
                  regd.add(y.n);
                }
                if (later) needBack.add(y);
                spent.add(y.n);
                hand.delete(y.n);
                continue;
              }
              /* registered: summon it to fuse when it isn't in hand, and summon
                 it again after when something later needs it */
              if (!inHand)
                (x.pre.some((q) => q.I.includes(y)) ? x.mid : x.first).push(
                  cost(y),
                );
              if (later) needBack.add(y);
              spent.add(y.n);
              hand.delete(y.n);
            }
            for (const z of needBack) {
              x.again.push(cost(z));
              hand.add(z.n);
              back.set(z.n, `${x.b.p.n} for ${md(x.it.day)}`);
              src.set(z.n, { it: x.it, back: 1 });
            }
            /* a row that can't be done yet takes nothing and summons nothing:
               later rows plan as if it hadn't happened */
            if (x.lack.length) {
              spent.clear();
              hand.clear();
              back.clear();
              regd.clear();
              src.clear();
              for (const n of S0[0]) spent.add(n);
              for (const n of S0[1]) hand.add(n);
              for (const [k, v] of S0[2]) back.set(k, v);
              for (const n of S0[3]) regd.add(n);
              for (const [k, v] of S0[4]) src.set(k, v);
              /* name everything it waits for, the ones it could have fused first too */
              x.lack = x.b.rc.ings
                .map((y) => y.n)
                .filter(
                  (n) => x.lack.includes(n) || x.pre.some((q) => q.n === n),
                );
              x.first = [];
              x.again = [];
              x.uses = [];
              x.pre = [];
              x.mid = [];
              x.clash = [];
              x.regPre = [];
              x.after = null;
            } else if (x.b.how === "fuse") {
              hand.add(x.b.p.n);
              src.set(x.b.p.n, { it: x.it });
            }
          }
          const byA = new Map(picks.map((x) => [x.a, x]));
          /* a later day of the same Arcana in this window keeps the box's pick, so every chip agrees with the box */
          for (const it of items) {
            const x = byA.get(it.c.a);
            if (x.it === it) {
              out.set(it.id, x);
              continue;
            }
            const Ld = lvAt(it.day.k);
            if (x.b) {
              out.set(
                it.id,
                x.lack && x.lack.length
                  ? { ...x, it, Ld }
                  : { ...x, it, Ld, rep: x.it },
              );
              continue;
            }
            out.set(it.id, {
              a: it.c.a,
              it,
              Ld,
              b: bringPick(it.c.a, Ld, null, it.ix),
              clash: [],
            });
          }
          /* what the next window starts from: fused away, and in hand */
          const gone = new Set([...spent].filter((n) => !hand.has(n)));
          return { out, picks, end: { gone, hand, regd, src } };
        }
        let PLAN = new Map(),
          WINP = new Map(),
          NEARWIN = new Set();
        function planAll() {
          PLAN = new Map();
          WINP = new Map();
          const groups = new Map();
          for (const it of order)
            if (earns(it) && !state.done.has(it.id)) {
              const g = it.win || 0;
              if (!groups.has(g)) groups.set(g, []);
              groups.get(g).push(it);
            }
          NEARWIN = new Set([...groups.keys()].slice(0, 2));
          let prev = null;
          for (const [g, items] of groups) {
            const r = planWindow(items, prev);
            prev = r.end;
            WINP.set(g, r.picks);
            for (const [id, x] of r.out) PLAN.set(id, x);
          }
        }
        /* the soonest window's pick that is n, if he carries it or the schedule has it for him */
        function soonPick(n) {
          const nx = nextItem();
          if (!nx) return null;
          const it = order
            .slice(nx.ix)
            .find((it) => earns(it) && !state.done.has(it.id));
          if (!it) return null;
          for (const x of WINP.get(it.win || 0) || [])
            if (
              x.b &&
              x.b.p.n === n &&
              (x.b.how === "held" || x.b.how === "route")
            )
              return x;
          return null;
        }
        const pickFor = (it) =>
          PLAN.get(it.id) || {
            b: bringPick(it.c.a, lvAt(it.day.k), null, it.ix),
            Ld: lvAt(it.day.k),
            clash: [],
          };
        const fmt = (t) => {
          let h = esc(t);
          h = h.replace(
            /(→ [A-Za-z ]+?(?:\d+|maxed))/g,
            '<span class="rank">$1</span>',
          );
          h = h.replace(
            /\(missable[^)]*\)/g,
            (m) => `<span class="miss">${m}</span>`,
          );
          h = h.replace(
            /^Last chance\b/,
            (m) => `<span class="miss">${m}</span>`,
          );
          h = h.replace(/\(optional\)/g, '<span class="opt">(optional)</span>');
          return h;
        };
        const colOf = (c) => (c.a ? ARC[c.a].c : `var(--c-${c.k})`);
        const pLink = (n) =>
          `<a class="plk" href="#p/${CP[n].slug}">${esc(n)}</a> <small>Lv ${CP[n].l}</small>`;
        const arcC = (n) => ARC[CP[n].a].c;
        const stepHtml = (it) => {
          const ps = it.ps;
          const tag =
            ps.verb === "Fuse"
              ? "Fuse"
              : ps.verb === "Summon"
                ? "Summon"
                : "Persona";
          const one = ps.ns.length === 1,
            n0 = ps.ns[0];
          const cost = ps.cost
            ? ` <small>${yen(estCost(CP[n0]))} est.</small>`
            : "";
          const tx = one
            ? `${ps.pre ? esc(ps.pre) + ps.verb.toLowerCase() : ps.verb} ` +
              `${pLink(n0)}${ps.post ? esc(ps.post) : ""}${cost}`
            : esc(ps.head);
          const subs = one
            ? ""
            : `<button class="dsum" type="button" aria-expanded="false" hidden>` +
              `</button><div class="subs${ps.verb === "Fuse" ? " ordered" : ""}">` +
              ps.ns
                .map(
                  (n, i) =>
                    `<label class="sub" style="--c:${arcC(n)}"><input type="checkbox" ` +
                    `data-sub="${it.id}" data-n="${i}"><span class="box"></span><span ` +
                    `class="t">${pLink(n)}</span></label>`,
                )
                .join("") +
              `</div>`;
          return (
            `<div class="pstep" data-step="${it.id}" role="group" ` +
            `aria-labelledby="step-${it.id}" style="--c:` +
            `${one ? arcC(n0) : "var(--c-vel)"}"><label class="it"><input ` +
            `type="checkbox" data-id="${it.id}"><span class="box"></span><span ` +
            `class="t"><span class="tag k" style="--c:var(--c-vel)">${tag}</span>` +
            `<span class="tx" id="step-${it.id}">${tx}</span></span></label>${subs}</div>`
          );
        };
        const itemHtml = (it) => {
          if (it.ps) return stepHtml(it);
          const c = it.c;
          const tag = c.a ? c.a : c.k === "stat" ? c.stat : CATS[c.k];
          const forced = FORCED.test(it.t);
          const storyTag =
            forced && tag !== CATS.story
              ? `<span class="tag k" style="--c:var(--c-story)">${CATS.story}</span>`
              : "";
          const statTag =
            c.k !== "stat" && c.stat
              ? `<span class="tag k" style="--c:var(--c-stat)">${esc(c.stat)}</span>`
              : "";
          let extra = "";
          if (earns(it))
            extra += `<span class="carry" data-id="${it.id}"></span>`;
          const un = UNL.get(it.id);
          if (un)
            extra += un
              .map((p) => {
                const P = PERS[p];
                return (
                  `<a class="chip" href="#p/${CP[p].slug}" style="--c:${ARC[P.a].c}">` +
                  `<b>Unlocks</b>${esc(p)} · Lv ${P.l}` +
                  `${GATES[p].after ? ` · from ${gateMd(GATES[p])}` : ""}</a>`
                );
              })
              .join("");
          return (
            `<label class="it${forced ? " forced" : ""}" style="--c:${colOf(c)}">` +
            `<input type="checkbox" data-id="${it.id}"><span class="box"></span>` +
            `<span class="t">${storyTag}` +
            `${
              tag
                ? `<span class="tag${c.a ? "" : " k"}"` +
                  `${
                    STAT_NOTE[tag] ? ` title="${esc(STAT_NOTE[tag])}"` : ""
                  }>${esc(tag)}</span>`
                : ""
            }${statTag}` +
            `<span class="tx">${fmt(it.t)}</span>` +
            `${
              extra ? `<span class="chips">${extra}</span>` : ""
            }</span></label>`
          );
        };
        const dayHtml = (day, prev) => {
          const wd = WD[new Date(yr(day.m), day.m - 1, day.d).getDay()];
          let free = "";
          if (prev && prev.m === day.m) {
            const gap = [];
            for (let x = prev.d + 1; x < day.d; x++) gap.push(`${day.m}/${x}`);
            if (gap.length)
              free =
                `<span class="free">Free before: ` +
                `${
                  gap.length > 3
                    ? gap[0] + "–" + gap[gap.length - 1]
                    : gap.join(", ")
                }</span>`;
          }
          const rankUps = new Set(
            day.slots.flatMap((s) => s.items.filter(earns).map((it) => it.c.a)),
          );
          const rankUpMarks = [...rankUps]
            .map(
              (a) =>
                `<span class="rankup" role="img" title="${a} rank-up" ` +
                `style="--c:${ARC[a].c}"></span>`,
            )
            .join("");
          return (
            `<section class="day" id="day-${day.k}"><div class="dh"><h3 ` +
            `class="date">${day.m}/${day.d} <span class="wd">${wd}</span></h3>` +
            `${rankUpMarks ? `<span class="rankups">${rankUpMarks}</span>` : ""}` +
            `<button class="dsum" type="button" aria-expanded="false" ` +
            `hidden></button>${free}</div>` +
            day.slots
              .map(
                (s) =>
                  `<div class="slot" data-s="${s.slot}"><div ` +
                  `class="sl${s.slot === "DH" ? " dh2" : ""}">${SLOTS[s.slot][0]}` +
                  `</div><div>` +
                  (s.slot === "DH" && PREP.get(day.k) && PREP.get(day.k).length
                    ? `<div class="prep" data-k="${day.k}"></div>`
                    : "") +
                  s.items.map(itemHtml).join("") +
                  `</div></div>`,
              )
              .join("") +
            `</section>`
          );
        };
        const months = [];
        for (const day of days) {
          const key = `${yr(day.m)}-${day.m}`;
          let mo = months[months.length - 1];
          if (!mo || mo.key !== key) {
            mo = { key, m: day.m, days: [] };
            months.push(mo);
          }
          mo.days.push(day);
        }
        const list = document.getElementById("list");
        list.innerHTML = months
          .map(
            (mo) =>
              `<div class="month" id="month-${mo.key}"><h2>${MONTHS[mo.m]} ${yr(mo.m)}</h2>` +
              mo.days.map((d, i) => dayHtml(d, mo.days[i - 1])).join("") +
              `</div>`,
          )
          .join("");
        const boxes = new Map();
        for (const b of list.querySelectorAll("input[data-id]"))
          boxes.set(b.dataset.id, b);
        const subBoxes = [...list.querySelectorAll("input[data-sub]")];
        const subId = (b) => `${b.dataset.sub}~${b.dataset.n}`;
        const personaCards = [...list.querySelectorAll(".pstep:has(.subs)")];
        const byId = new Map(order.map((it) => [it.id, it]));
        const carries = [...list.querySelectorAll(".carry")],
          preps = [...list.querySelectorAll(".prep")];
        document.getElementById("key").innerHTML = Object.entries(CATS)
          .filter(([k, v]) => v)
          .map(
            ([k, v]) =>
              `<span class="tag k" style="--c:var(--c-${k})">${k === "vel" ? "Persona, Fuse, Summon" : v}</span>`,
          )
          .join("");

        const carryHtml = (it) => {
          const x = pickFor(it),
            { b, Ld } = x;
          const A = ARC[it.c.a];
          return b
            ? `<a class="chip" href="#p/${b.p.slug}" style="--c:${A.c}"><b>Bring</b>` +
                `${esc(b.p.n)} · Lv ${pickLv(b)} · ` +
                `${esc(
                  b.how === "fuse"
                    ? x.after
                      ? `fuse it after the ${md(x.after.day)} hangout`
                      : "fuse it"
                    : b.how === "route"
                      ? `schedule, ${md(b.e.it.day)}`
                      : howText(b, x),
                )}</a>`
            : `<span class="chip dim" style="--c:${A.c}"><b>Bring</b>None at Lv ${Ld} yet</span>`;
        };

        /* ---------- guide render ---------- */
        /* a special recipe ingredient that opens later than the Persona's own gate */
        const recLate = (p) => {
          let best = null;
          const k0 = gateK(GATES[p]);
          for (const x of CP[p].rec || []) {
            const g = GATES[x];
            if (
              g &&
              g.it &&
              gateK(g) > k0 &&
              (!best || gateK(g) > gateK(best.g))
            )
              best = { x, g };
          }
          return best;
        };
        const dayAt = (k) =>
          (days.find((d) => d.k >= k) || days[days.length - 1]).k;
        let unlOpen = false;
        function renderUnlocks() {
          const rows = [];
          for (const p in GATES) {
            const g = GATES[p];
            if (g.it) rows.push({ p, g });
          }
          rows.sort(
            (x, y) => gateK(x.g) - gateK(y.g) || PERS[x.p].l - PERS[y.p].l,
          );
          const nOpen = rows.filter(({ g }) => gateOpen(g)).length;
          document.getElementById("unlocks").innerHTML =
            rows
              .filter(({ g }) => unlOpen || !gateOpen(g))
              .map(({ p, g }) => {
                const P = PERS[p];
                const got = gateOpen(g);
                return (
                  `<tr class="${got ? "got" : ""}"><td class="n"><a href="#day-` +
                  `${dayAt(gateK(g))}">${gateMd(g)}</a></td><td><span class="pill" ` +
                  `style="--c:${ARC[P.a].c}">${P.a}</span>${plink(p)} <small ` +
                  `class="src">Lv ${P.l}</small></td><td>` +
                  `${esc(g.why)}${(() => {
                    const l = recLate(p);
                    return l
                      ? `. Its recipe also needs ${esc(l.x)}, from ${gateMd(l.g)}`
                      : "";
                  })()}</td></tr>`
                );
              })
              .join("") +
            /* Personas an Elizabeth request unlocks: no fixed date */
            REQ_UNLOCKS.filter((p) => unlOpen || !PT.req.includes(p.u.n))
              .map(
                (p) =>
                  `<tr class="${PT.req.includes(p.u.n) ? "got" : ""}"><td ` +
                  `class="n">Request</td><td><span class="pill" style="--c:${ARC[p.a].c}` +
                  `">${p.a}</span>${plink(p.n)} <small class="src">Lv ${p.l}</small></td>` +
                  `<td>Elizabeth's request #${p.u.n}` +
                  `${reqOpen(p.u.n) ? `, from ${reqOpen(p.u.n)}` : ""}, ` +
                  `${esc(p.u.ask || "")} (reward: ${esc(p.u.item)})</td></tr>`,
              )
              .join("") +
            (nOpen
              ? `<tr><td colspan="3"><button type="button" class="sm" id="unlshow">` +
                `${
                  unlOpen
                    ? "Hide the ones already open"
                    : `Show ${nOpen} already open`
                }` +
                `</button></td></tr>`
              : "");
        }

        /* ---------- social tab ---------- */
        class SocialTab {
  #panel;
  #links;
  #bonus;
  #gameState;
  constructor(panel, links, bonus, gameState) {
    this.#panel = panel;
    this.#links = links;
    this.#bonus = bonus;
    this.#gameState = gameState;
  }
  paint(arcana) {
    const isOpen = arcana && this.#gameState.isUnlocked(arcana);
    this.#panel.innerHTML = isOpen ? this.#page(arcana) : this.#list();
  }
  #list() {
    const unlocked = ARC_ORDER.filter((a) => this.#gameState.isUnlocked(a));
    if (!unlocked.length)
      return (
        `<h2>Social Links</h2><p class="lead">A Social Link shows ` +
        `here once you check off its first rank on the Schedule.</p>`
      );
    return (
      `<h2>Social Links</h2><div class="tw"><table><thead><tr>` +
      `<th>Arcana</th><th>With</th><th>Rank</th><th>Next rank-up</th>` +
      `</tr></thead><tbody>${unlocked.map((a) => this.#row(a)).join("")}` +
      `</tbody></table></div>`
    );
  }
  #row(arcana) {
    const { c, slug } = ARC[arcana];
    return (
      `<tr style="--c:${c}"><td><span class="pill">${arcana}</span>` +
      `</td><td><a class="pn" href="#social/${slug}">` +
      `${esc(this.#links[arcana].person)}</a></td><td class="n">` +
      `${this.#gameState.rank(arcana)}/${GameState.MAX_RANK}</td>` +
      `<td class="n">${this.#nextRankUpDate(arcana)}</td></tr>`
    );
  }
  #page(arcana) {
    return (
      this.#heading(arcana) +
      this.#nextRankUpSection(arcana) +
      this.#whatYouGet(arcana)
    );
  }
  #heading(arcana) {
    const link = this.#links[arcana];
    const story = link.story_ranks
      ? `<p class="lead">The story ranks this link.</p>`
      : "";
    return (
      `<div class="ph" style="--c:${ARC[arcana].c}">` +
      `${backLink("#social", "All Social Links")}<div class="phh"><span ` +
      `class="pill">${arcana}</span><h2>${esc(link.person)}</h2>` +
      `<span class="rank">Rank ${this.#gameState.rank(arcana)}/` +
      `${GameState.MAX_RANK}</span></div></div>${story}`
    );
  }
  #nextRankUpSection(arcana) {
    const date = this.#nextRankUpDate(arcana);
    return date ? `<h3>Next rank-up</h3><p>${date}</p>` : "";
  }
  #nextRankUpDate(arcana) {
    const line = this.#gameState.nextRankUp(arcana);
    return line ? `<a href="#day-${line.day.k}">${md(line.day)}</a>` : "";
  }
  #whatYouGet(arcana) {
    const { fact, source } = this.#bonus;
    return (
      `<h3>What you get</h3><p>` +
      `${esc(fact.replace("{arcana}", arcana))} (<a href="${source.url}" ` +
      `target="_blank" rel="noopener">${esc(source.name)}</a>).</p>` +
      this.#reward(arcana)
    );
  }
  #reward(arcana) {
    const { rank_10_persona: persona, rank_10_item: item } =
      this.#links[arcana];
    const reward =
      `<p>At rank ${GameState.MAX_RANK} you can fuse ${pn(persona)}` +
      `${item ? `, and you get the item ${esc(item)}` : ""}.</p>`;
    if (this.#gameState.isMaxed(arcana)) return reward;
    return (
      `<details class="reveal"><summary>A reward waits at rank ` +
      `${GameState.MAX_RANK}</summary>${reward}</details>`
    );
  }
}

        function paintSocial() {
          const gameState = new GameState(order, state.done);
          const address = decodeURIComponent(location.hash.slice(1));
          new SocialTab(
            panels.social,
            SOCIAL_LINKS,
            SOCIAL_LINK_BONUS,
            gameState,
          ).paint(socialLinkAt(address));
        }

        /* ---------- paint ---------- */
        /* locks only change with gate checkoffs, the date, DLC, requests or his
           compendium; rebuild them then, not on every checkoff */
        let lastSig = null;
        function lockSig() {
          let x = `${PT.dateK || 0}|${progK()}|${JSON.stringify(PT.dlc)}|${PT.req.join(",")}|`;
          for (const n in GATES) {
            const g = GATES[n];
            x += g.it && state.done.has(g.it.id) ? 1 : 0;
          }
          for (const n in PT.own) {
            const o = PT.own[n];
            x += `${n}${o.reg ? 1 : o.reg === false ? 0 : ""}${o.held ? 1 : o.held === false ? 0 : ""};`;
          }
          if (ROWN)
            for (const [n, o] of ROWN)
              x += `r${n}${o.reg ? 1 : 0}${o.held ? 1 : 0};`;
          return x;
        }
        const nextItem = () => order.find((it) => !state.done.has(it.id));
        const lvlIn = document.getElementById("lvl"),
          showAboveIn = document.getElementById("showabove");
        function paintLvl() {
          lvlIn.value = state.lvl || "";
          lvlIn.placeholder = curLvl();
          showAboveIn.checked = PT.opts.showAboveLevel;
          showAboveIn.disabled = !state.lvl;
        }
        /* checking items off folds lines and days away above or around what
           he's reading: keep the next open line where it was */
        function schedAnchor(el) {
          const L = document.getElementById("schedule");
          if (L.hidden) return null;
          if (el) return { el, top: el.getBoundingClientRect().top };
          const top = document
            .querySelector(".bar")
            .getBoundingClientRect().bottom;
          for (const lab of document.querySelectorAll(
            "#list label.it:not(.x)",
          )) {
            const r = lab.getBoundingClientRect();
            if (r.height > 0 && r.top >= top) return { el: lab, top: r.top };
          }
          return null;
        }
        function keepAnchor(a) {
          if (!a || !a.el.isConnected) return;
          const d = a.el.getBoundingClientRect().top - a.top;
          if (Math.abs(d) >= 1)
            window.scrollBy({ top: d, behavior: "instant" });
        }
        /* what a fusion line waits for: nothing once its Persona is his,
           otherwise its recipe's ingredients he hasn't registered or isn't
           carrying */
        const needsFor = (it, j) =>
          !it.ps.recs[j] || stepDone(it, j) || mine(CP[it.ps.ns[j]])
            ? []
            : it.ps.recs[j].filter((n) => !mine(CP[n]));
        function showNeeds(box, needs) {
          box.disabled = needs.length > 0;
          box.parentElement.classList.toggle("blocked", box.disabled);
          box.title = box.disabled ? `Needs ${andList(needs)}` : "";
        }
        /* a day's or a card's button for the lines it folded away */
        function paintShowDone(sum, folded) {
          sum.hidden = !folded;
          if (sum.hidden) return;
          const open = sum.closest(".pstep, .day").classList.contains("open");
          sum.textContent = open ? "Hide done" : `Show done: ${folded}`;
          sum.setAttribute("aria-expanded", String(open));
        }
        function paint(el) {
          const a = schedAnchor(el);
          paintNow();
          keepAnchor(a);
        }
        function paintNow() {
          routeOwnCompute();
          if (OWN_TRIM) {
            OWN_TRIM = false;
            ptStore();
          }
          const sig = lockSig();
          if (sig !== lastSig) {
            lastSig = sig;
            refreshLocks();
          }
          BRING = new Map();
          const nx = nextItem(),
            nxI = nx ? nx.ix : order.length;
          for (const [id, b] of boxes) {
            b.checked = state.done.has(id);
            const lab = b.parentElement;
            lab.classList.toggle("x", b.checked);
            lab.classList.toggle("past", byId.get(id).ix < nxI);
            const st = lab.parentElement;
            if (st.classList.contains("pstep"))
              st.classList.toggle("past", b.checked && byId.get(id).ix < nxI);
          }
          for (const b of subBoxes) {
            b.checked =
              state.done.has(b.dataset.sub) || state.done.has(subId(b));
            b.parentElement.classList.toggle("x", b.checked);
            const it = byId.get(b.dataset.sub),
              j = +b.dataset.n;
            if (it.ps.recs[j]) showNeeds(b, needsFor(it, j));
          }
          for (const [id, b] of boxes) {
            const ps = byId.get(id).ps;
            if (!ps || ps.verb !== "Fuse") continue;
            if (ps.ns.length === 1) {
              if (ps.recs[0]) showNeeds(b, needsFor(byId.get(id), 0));
              continue;
            }
            /* the card's own box fuses every line in order, so what an
               earlier line makes counts as his */
            const it = byId.get(id);
            b.disabled = ps.ns.some((n, j) =>
              needsFor(it, j).some((y) => !ps.ns.slice(0, j).includes(y)),
            );
            b.parentElement.classList.toggle("blocked", b.disabled);
          }
          for (const day of days) {
            const el = document.getElementById("day-" + day.k);
            const past = (it) => it.ix < nxI;
            const all = day.slots.every((s) => s.items.every(past));
            el.classList.toggle("done", all);
            el.classList.toggle("now", !!nx && nx.day === day);
            const fin = [];
            let lines = 0;
            for (const s of day.slots) {
              const sd = s.items.every(past);
              el.querySelector(`.slot[data-s="${s.slot}"]`).classList.toggle(
                "sdone",
                sd,
              );
              if (sd) fin.push(SLOTS[s.slot][0]);
              else lines += s.items.filter(past).length;
            }
            const folded = [
              ...fin,
              lines ? `${lines} ${lines === 1 ? "line" : "lines"}` : "",
            ];
            paintShowDone(
              el.querySelector(".dh .dsum"),
              all ? "" : folded.filter(Boolean).join(", "),
            );
          }
          for (const card of personaCards) {
            const n = card.querySelectorAll("label.sub.x:not(.hold)").length;
            paintShowDone(
              card.querySelector(".dsum"),
              n ? `${n} ${n === 1 ? "Persona" : "Personas"}` : "",
            );
          }
          for (const mo of months) {
            document.getElementById("month-" + mo.key).classList.toggle(
              "done",
              mo.days.every((d) =>
                document
                  .getElementById("day-" + d.k)
                  .classList.contains("done"),
              ),
            );
          }
          let n = 0;
          for (const id of state.done) if (boxes.has(id)) n++;
          const tot = order.length;
          document.getElementById("fill").style.width =
            ((100 * Math.min(n, tot)) / tot).toFixed(1) + "%";
          document.getElementById("where").innerHTML = nx
            ? `<b>${nx.day.m}/${nx.day.d}</b> ~ ` +
              `<span class="sl${nx.slot === "DH" ? " dh2" : ""}">` +
              `${SLOTS[nx.slot][0]}</span>`
            : `All ${tot} done`;
          if (document.activeElement !== lvlIn) paintLvl();
          planAll();
          for (const s of carries)
            s.innerHTML = carryHtml(byId.get(s.dataset.id));
          for (const el of preps) {
            const picks = WINP.get(+el.dataset.k) || [];
            el.hidden = !picks.length;
            if (!picks.length) continue;
            el.innerHTML =
              `<h4>Personas for the next Social Links</h4><div class="chips">` +
              picks
                .map((x) => {
                  const { a, it, Ld, b } = x,
                    A = ARC[a];
                  if (!b)
                    return (
                      `<span class="chip dim" style="--c:${A.c}"><b>${esc(a)}</b>` +
                      `None at Lv ${Ld} yet<small>${md(it.day)}</small></span>`
                    );
                  return (
                    `<a class="chip${
                      b.how === "fuse" ? "" : " have"
                    }" href="#p/` +
                    `${b.p.slug}" style="--c:${A.c}"><b>${esc(a)}</b>${esc(b.p.n)} · Lv ` +
                    `${pickLv(b)}<small>${md(it.day)}</small><i>` +
                    `${esc(howText(b, x))}</i></a>`
                  );
                })
                .join("") +
              `</div>`;
          }
          const up =
            nxI >= order.length
              ? []
              : order
                  .slice(nxI)
                  .filter((it) => earns(it) && !state.done.has(it.id))
                  .slice(0, 5);
          const dn = (day) => Date.UTC(yr(day.m), day.m - 1, day.d) / 864e5,
            now = nx ? dn(nx.day) : 0;
          const rel = (day) => {
            const g = dn(day) - now;
            return g <= 0
              ? ["today", "Today"]
              : g === 1
                ? ["soon", "Tomorrow"]
                : g <= 3
                  ? ["soon", `In ${g} days`]
                  : ["", `In ${g} days`];
          };
          document.getElementById("upnext").innerHTML =
            `<h2>Next Social Links</h2>${up.length ? lvNote() : ""}` +
            (up.length
              ? up
                  .map((it) => {
                    const A = ARC[it.c.a];
                    const x = pickFor(it),
                      b = x.b;
                    const [rc, rt] = rel(it.day);
                    return (
                      `<a class="ur ${rc}" href="#day-${it.day.k}" style="--c:${A.c}"><span ` +
                      `class="d">${md(it.day)}<em>${rt}</em></span><span class="pill">` +
                      `${it.c.a}</span><span class="w"><span>${fmt(it.t)}</span><small>` +
                      `${
                        b
                          ? `Bring ${esc(b.p.n)} · Lv ${pickLv(b)} · ${esc(howText(b, x))}`
                          : `None at Lv ${lvAt(it.day.k)} yet`
                      }` +
                      `</small></span></a>`
                    );
                  })
                  .join("")
              : `<p class="lead">None left.</p>`);
          renderUnlocks();
          paintSocial();
          paintComp();
          if (!setp.hidden && setKind() === "comp") {
            const a = document.activeElement,
              sel =
                a && setp.contains(a)
                  ? [...a.attributes]
                      .filter((x) => x.name.startsWith("data-"))
                      .map((x) => `[${x.name}="${CSS.escape(x.value)}"]`)
                      .join("")
                  : "";
            fillSet();
            if (sel) {
              const v =
                setp.querySelector(sel) ||
                setp.querySelector('[data-pt="month"]');
              if (v) v.focus({ preventScroll: true });
            }
          }
          setDot();
        }

        /* ---------- tabs and links ---------- */
        const panels = {};
        for (const k of [
          "schedule",
          "social",
          "personas",
          "persona",
          "fuse",
          "fusion",
        ])
          panels[k] = document.getElementById(k);
        const tabFor = (h) =>
          h === "social" || h.startsWith("social/")
            ? "social"
            : h.startsWith("p/")
              ? "persona"
              : h === "personas" || h === "fuse" || h === "fusion"
                ? h
                : h === "sources" || h === "diffs" || h === "unlock-dates"
                  ? "fusion"
                  : "schedule";
        function socialLinkAt(address) {
          return ARC_ORDER.find((a) => address === `social/${ARC[a].slug}`);
        }
        const BASE_TITLE = document.title;
        const TAB_NAMES = {
          schedule: "Schedule",
          social: "Social",
          personas: "Personas",
          fuse: "Fuse",
          fusion: "Guide",
        };
        function route(scroll) {
          const h = decodeURIComponent(location.hash.slice(1));
          const tab = tabFor(h);
          for (const k in panels) panels[k].hidden = k !== tab;
          /* level, cost and skills typed on a Persona page reach the schedule once he leaves it */
          if (OWN_DIRTY && tab !== "persona") {
            OWN_DIRTY = false;
            paintNow();
          }
          {
            const p = tab === "persona" ? BYSLUG[h.slice(2)] : null;
            document.title = `${p ? p.n : TAB_NAMES[tab] || "Personas"} · ${BASE_TITLE}`;
          }
          const tabKey = tab === "persona" ? "personas" : tab;
          for (const a of document.querySelectorAll(".tabs a"))
            (a.toggleAttribute("aria-current", false),
              a.dataset.tab === tabKey &&
                a.setAttribute("aria-current", "page"));
          paintSocial();
          paintComp();
          if (typeof setDot === "function") setDot();
          if (
            scroll &&
            location.hash &&
            tab !== "schedule" &&
            (panels[h] || h.startsWith("p/") || h.startsWith("social/"))
          ) {
            const hd = panels[tab].querySelector("h2");
            if (hd) {
              hd.tabIndex = -1;
              hd.focus({ preventScroll: true });
            }
          }
          if (!scroll) return;
          const el =
            h && !panels[h] && !h.startsWith("p/")
              ? document.getElementById(h)
              : null;
          if (el) {
            if (
              el.classList.contains("day") &&
              el.classList.contains("done") &&
              document.body.classList.contains("hide")
            ) {
              document.body.classList.remove("hide");
              setSd();
            }
            const f = el.matches("h1,h2,h3")
              ? el
              : el.querySelector("h3,h2") || el;
            f.tabIndex = -1;
            f.focus({ preventScroll: true });
            requestAnimationFrame(() => el.scrollIntoView({ block: "start" }));
          } else if (tab === "schedule" && !h) jump();
          else
            window.scrollTo(
              0,
              Math.min(
                scrollY,
                document.querySelector("header.top").offsetHeight,
              ),
            );
        }
        /* the Guide, a Persona's page and a Social Link's page have a Back: each
   of their entries in history holds the steps back to where he came from,
   past all of the Guide's own entries; no steps when the page opened on it */
        const hasBack = (h) =>
          tabFor(h) === "fusion" ||
          h.startsWith("p/") ||
          h.startsWith("social/");
        if (hasBack(location.hash.slice(1)) && !history.state)
          history.replaceState({ steps: 0 }, "");
        let shownEntry = history.state;
        function backEntry(oldURL) {
          const isWithinGuide =
            tabFor(location.hash.slice(1)) === "fusion" &&
            tabFor(new URL(oldURL).hash.slice(1)) === "fusion";
          if (!isWithinGuide) return { steps: 1 };
          const { steps } = shownEntry;
          return { steps: steps ? steps + 1 : 0 };
        }
        /* added before route's listener, which paints the page's Back from it
   and scrolls to the top of the Guide */
        window.addEventListener("hashchange", (e) => {
          const isNewEntry = hasBack(location.hash.slice(1)) && !history.state;
          if (isNewEntry) history.replaceState(backEntry(e.oldURL), "");
          shownEntry = history.state;
        });
        /* the link at the top of a Persona's or Social Link's page: Back to
   where he came from, or the whole list when the page opened on it */
        function backLink(list, listName) {
          return shownEntry.steps
            ? `<a href="${list}" class="back" data-back>Back</a>`
            : `<a href="${list}" class="back">${listName}</a>`;
        }
        /* Back, the bar's button on the Guide and the link on a page */
        document.addEventListener("click", (e) => {
          if (!e.target.closest("[data-back]")) return;
          e.preventDefault();
          const { steps } = shownEntry;
          if (!steps) return jump();
          history.go(-steps);
        });
        /* a link he taps keeps his scroll spot in the entry he leaves */
        document.addEventListener(
          "click",
          (e) => {
            if (e.target.closest('a[href^="#"]'))
              history.replaceState({ ...history.state, y: scrollY }, "");
          },
          true,
        );
        window.addEventListener("hashchange", () => route(true));
        /* after route's scroll, which waits a frame for a card or a day;
   instant, so it ends route's smooth scroll instead of waiting behind it */
        window.addEventListener("hashchange", () => {
          const entry = history.state;
          if (!entry || !("y" in entry)) return;
          requestAnimationFrame(() =>
            scrollTo({ top: entry.y, behavior: "instant" }),
          );
        });
        function jump() {
          const nx = nextItem();
          if (!nx) return;
          if (location.hash && tabFor(location.hash.slice(1)) !== "schedule") {
            history.replaceState(null, "", "#schedule");
            route(false);
          }
          const d = document.getElementById("day-" + nx.day.k);
          (
            (d.classList.contains("open") &&
              d.querySelector(`.slot[data-s="${nx.slot}"]`)) ||
            d
          ).scrollIntoView({ block: "start" });
        }

        /* ---------- save ----------
   Every change saves on this device at once and to his account a moment later.
   The page reads his account when it opens and takes a copy saved there by
   another device. There is no live sync: if another device saves while this page
   is open, the page stops writing to his account and offers a refresh. */
        const syncEl = document.getElementById("sync");
        function saveLocal() {
          try {
            localStorage.setItem(
              KEY,
              JSON.stringify({ done: [...state.done], t: state.t }),
            );
            state.lvl
              ? localStorage.setItem(LKEY, String(state.lvl))
              : localStorage.removeItem(LKEY);
          } catch (e) {}
        }
        let pt = null;
        const changed = (later) => {
          state.t = Date.now();
          saveLocal();
          queueSave("s");
          clearTimeout(pt);
          if (later) pt = setTimeout(paint, 450);
          else paint();
        };
        const holds = new Map();
        /* the same Persona on two cards of one time slot (4/21 has it on the
           "have" card and the fusion card) is one Persona */
        const subName = (b) => byId.get(b.dataset.sub).ps.ns[+b.dataset.n];
        const twins = (b) => {
          const it = byId.get(b.dataset.sub),
            n = subName(b);
          return subBoxes.filter(
            (x) =>
              x !== b &&
              x.dataset.sub !== b.dataset.sub &&
              subName(x) === n &&
              byId.get(x.dataset.sub).day === it.day &&
              byId.get(x.dataset.sub).slot === it.slot,
          );
        };
        /* a checked line folds away after its hold once nothing before it is left open */
        function willFold(it) {
          const nx = nextItem(),
            nxI = nx ? nx.ix : order.length;
          if (it.ix >= nxI) return false;
          if (
            document
              .getElementById("day-" + it.day.k)
              .classList.contains("open")
          )
            return false;
          return (
            !it.day.slots.every((s) => s.items.every((x) => x.ix < nxI)) ||
            document.body.classList.contains("hide")
          );
        }
        /* a line checked off stays for 2 seconds, then folds if folds() says
           so; one unchecked stays where it is */
        function holdLine(lab, key, checked, folds) {
          clearTimeout(holds.get(key));
          holds.delete(key);
          lab.classList.remove("fade");
          lab.classList.toggle("hold", checked);
          if (!checked) {
            if (!holds.size && list.querySelector("label.hold")) endHolds();
            return;
          }
          holds.set(
            key,
            setTimeout(() => {
              const end = () => {
                holds.delete(key);
                if (!holds.size) endHolds();
              };
              if (REDUCED.matches || !folds()) end();
              else {
                lab.classList.add("fade");
                holds.set(key, setTimeout(end, 220));
              }
            }, 2000),
          );
        }
        /* the last hold to end clears every hold at once, so lines that folded together go in one repaint */
        function endHolds() {
          const a = schedAnchor();
          for (const l of list.querySelectorAll("label.hold"))
            l.classList.remove("hold", "fade");
          paintNow();
          keepAnchor(a);
        }
        /* a repaint folds a held day line's day early; a held Persona folds
           nothing but itself */
        const isDayLineHeld = () =>
          list.querySelector("label.it.hold") !== null;
        list.addEventListener("change", (e) => {
          let b = e.target;
          if (!b.dataset) return;
          let fromSub = false,
            own = false;
          if (b.dataset.sub) {
            const pid = b.dataset.sub,
              subs = subBoxes.filter((x) => x.dataset.sub === pid),
              pit = byId.get(pid),
              j = +b.dataset.n;
            if (state.done.has(pid))
              subs.forEach((x) => state.done.add(subId(x)));
            own = b.checked ? useUp(pit, j) : unUse(pit, j);
            b.checked ? state.done.add(subId(b)) : state.done.delete(subId(b));
            ROWN = null;
            b.parentElement.classList.toggle("x", b.checked);
            for (const x of twins(b))
              if (x.checked !== b.checked)
                queueMicrotask(() => {
                  if (x.checked !== b.checked) {
                    x.checked = b.checked;
                    x.dispatchEvent(new Event("change", { bubbles: true }));
                  }
                });
            const all = subs.every((x) => state.done.has(subId(x))),
              pb = boxes.get(pid);
            if (all === state.done.has(pid)) {
              state.t = Date.now();
              saveLocal();
              queueSave("s");
              if (own) ptSave();
              const line = b.parentElement,
                card = line.closest(".pstep");
              holdLine(
                line,
                subId(b),
                b.checked,
                () => b.checked && !card.classList.contains("open"),
              );
              if (!isDayLineHeld()) paint();
              return;
            }
            pb.checked = all;
            b = pb;
            fromSub = true;
          }
          if (!b.dataset.id) return;
          const id = b.dataset.id,
            lab = b.parentElement,
            it = byId.get(id);
          if (it.ps && !fromSub)
            it.ps.ns.forEach((n, j) => {
              if (
                b.checked
                  ? !state.done.has(`${id}~${j}`) && useUp(it, j)
                  : unUse(it, j)
              )
                own = true;
            });
          const an = schedAnchor();
          b.checked ? state.done.add(id) : state.done.delete(id);
          ROWN = null;
          /* the same Persona on another card of this slot follows */
          if (it.ps && !fromSub)
            for (const s of subBoxes)
              if (s.dataset.sub === id)
                for (const x of twins(s))
                  queueMicrotask(() => {
                    if (x.checked !== b.checked) {
                      x.checked = b.checked;
                      x.dispatchEvent(new Event("change", { bubbles: true }));
                    }
                  });
          if (!b.checked && !fromSub)
            for (const x of subBoxes)
              if (x.dataset.sub === id) state.done.delete(subId(x));
          state.t = Date.now();
          saveLocal();
          queueSave("s");
          if (own) ptSave();
          lab.classList.toggle("x", b.checked);
          keepAnchor(an);
          holdLine(lab, id, b.checked, () => willFold(it));
          if (!b.checked && !isDayLineHeld()) paint();
        });
        document.addEventListener("click", (e) => {
          if (e.target.id === "unlshow") {
            unlOpen = !unlOpen;
            paint();
            const b = document.getElementById("unlshow");
            if (b) b.focus({ preventScroll: true });
          }
        });
        list.addEventListener("click", (e) => {
          const b = e.target.closest(".dsum");
          if (!b) return;
          b.closest(".pstep, .day").classList.toggle("open");
          paint(b);
        });
        lvlIn.addEventListener("change", () => {
          state.lvl = lvNum(lvlIn.value);
          changed();
          paintLvl();
        });
        document.getElementById("where").addEventListener("click", jump);
        const sd = document.getElementById("showdone");
        function setSd() {
          sd.checked = !document.body.classList.contains("hide");
          setDot();
        }
        sd.addEventListener("change", () => {
          const a = schedAnchor();
          document.body.classList.toggle("hide", !sd.checked);
          keepAnchor(a);
          setDot();
          try {
            localStorage.setItem(
              HKEY,
              document.body.classList.contains("hide") ? "1" : "0",
            );
          } catch (e) {}
        });
        const rs = document.getElementById("reset");
        let armed = false;
        rs.addEventListener("click", () => {
          if (!armed) {
            armed = true;
            rs.textContent = "Tap again to confirm";
            setTimeout(() => {
              armed = false;
              rs.textContent = "Start over";
            }, 4000);
            return;
          }
          armed = false;
          rs.textContent = "Start over";
          /* registrations first, while the checkoffs that gave them still count */
          for (const p of COMP.personas) {
            const o = mine(p);
            if (o && o.reg && !o.def)
              PT.own[p.n] = Object.assign(PT.own[p.n] || {}, { reg: true });
          }
          state.done = defaultDone();
          state.lvl = null;
          PT.dateK = null;
          PT.cl = {};
          PT.tr = {};
          for (const n in PT.own) {
            const o = PT.own[n];
            delete o.held;
            if (!Object.keys(o).length) delete PT.own[n];
          }
          ROWN = null;
          refreshLocks();
          ptSave();
          changed();
          jump();
        });

        /* the settings panel: one button in the header; what it holds follows the tab */
        var setb = document.getElementById("setb"),
          setp = document.getElementById("setpanel");
        function curTab() {
          const s = document.querySelector("main section.panel:not([hidden])");
          return s ? s.id : "schedule";
        }
        function setKind() {
          const k = curTab();
          if (k === "fusion") return null;
          return k === "schedule" || k === "social" ? k : "comp";
        }
        /* the Guide has no settings: Back takes the button's place there */
        function setDot() {
          const k = setKind();
          setb.hidden = !k;
          document.getElementById("guideback").hidden = !!k;
          const on =
            k === "schedule"
              ? !document.body.classList.contains("hide")
              : k === "comp"
                ? !!(
                    PT.opts.locked ||
                    PT.opts.ignore ||
                    PT.dateK ||
                    PT.opts.showAboveLevel
                  )
                : false;
          setb.querySelector(".dot").hidden = !on;
          setb.setAttribute(
            "aria-label",
            on ? "Settings, some changed" : "Settings",
          );
        }
        /* under the button on iPad and wide screens; a sheet from the bottom, above the keyboard, on iPhone */
        const SHEET = window.matchMedia
          ? matchMedia("(max-width:520px)")
          : { matches: false };
        function placeSet() {
          const vv = window.visualViewport,
            vt = vv ? vv.offsetTop : 0,
            vh = vv ? vv.height : innerHeight;
          if (SHEET.matches) {
            setp.style.top = "";
            setp.style.right = "";
            setp.style.bottom = Math.max(0, innerHeight - vt - vh) + "px";
            setp.style.maxHeight = Math.round(vh * 0.85) + "px";
            return;
          }
          const r = document.querySelector(".bar").getBoundingClientRect(),
            bb = setb.getBoundingClientRect(),
            top = Math.max(0, r.bottom) + 6;
          setp.style.bottom = "";
          setp.style.top = top + "px";
          setp.style.right =
            Math.max(
              8,
              Math.min(
                innerWidth - bb.right,
                innerWidth - Math.min(440, innerWidth - 16) - 8,
              ),
            ) + "px";
          setp.style.maxHeight = vt + vh - top - 12 + "px";
        }
        function fillSet() {
          const k = setKind();
          for (const s of setp.querySelectorAll(".sp-sec"))
            s.hidden = s.dataset.for !== k;
          if (k === "comp")
            document.getElementById("spcomp").innerHTML = panelCompHtml();
        }
        function openSet() {
          if (!setKind()) return;
          fillSet();
          placeSet();
          setp.hidden = false;
          setb.setAttribute("aria-expanded", "true");
          const f = setp.querySelector(
            ".sp-sec:not([hidden]) input,.sp-sec:not([hidden]) button",
          );
          (f || document.getElementById("spx")).focus({ preventScroll: true });
        }
        function closeSet(back) {
          if (setp.hidden) return;
          setp.hidden = true;
          setb.setAttribute("aria-expanded", "false");
          if (back) setb.focus({ preventScroll: true });
        }
        setb.addEventListener("click", () =>
          setp.hidden ? openSet() : closeSet(true),
        );
        document
          .getElementById("spx")
          .addEventListener("click", () => closeSet(true));
        document.addEventListener("keydown", (e) => {
          if (e.key === "Escape" && !setp.hidden && !acOpen()) {
            closeSet(true);
          }
        });
        document.addEventListener("pointerdown", (e) => {
          if (
            !setp.hidden &&
            !setp.contains(e.target) &&
            !setb.contains(e.target) &&
            !e.target.closest("#acl")
          )
            closeSet(false);
        });
        document.addEventListener("click", (e) => {
          if (e.target.closest("[data-openset]")) openSet();
        });
        window.addEventListener("resize", () => {
          if (!setp.hidden) placeSet();
        });
        if (window.visualViewport)
          for (const ev of ["resize", "scroll"])
            visualViewport.addEventListener(ev, () => {
              if (!setp.hidden) placeSet();
            });
        window.addEventListener("hashchange", () => {
          closeSet(false);
          setDot();
        });

        /* day headers stop just under the sticky bar, whatever its height */
        {
          const bar = document.querySelector(".bar");
          if (window.ResizeObserver)
            new ResizeObserver(() => {
              document.documentElement.style.scrollPaddingTop =
                bar.offsetHeight + 8 + "px";
            }).observe(bar);
        }
        setSd();
        compEvents();
        paint();
        route(true);
        /* his account copy of one saved document: "s" the schedule (checkoffs and level), "p" the playthrough.
   Each save carries a stamp t; SEEN holds the stamp this device last read from or wrote to his account,
   so a different stamp there means another device saved since. */
        const COPY = {
          s: {
            now: () => state.t,
            bump: (t) => {
              state.t = t;
              saveLocal();
            },
            doc: () => {
              const d = { done: [...state.done].join(","), t: state.t };
              if (state.lvl) d.lvl = state.lvl;
              return d;
            },
            take: (v) => {
              const s = doneSet(v.done);
              if (!s) return false;
              state = {
                done: s.size ? s : defaultDone(),
                t: +v.t || 0,
                lvl: lvNum(v.lvl),
              };
              saveLocal();
              ROWN = null;
              return true;
            },
          },
          p: {
            now: () => PT.t,
            bump: (t) => {
              PT.t = t;
              ptStore();
            },
            doc: () => ({ json: JSON.stringify(PT), t: PT.t }),
            take: (v) => {
              let n = null;
              try {
                n = ptLoad(v.json);
              } catch (e) {}
              if (!n) return false;
              n.t = +v.t || 0;
              PT = n;
              ptStore();
              return true;
            },
          },
        };
        const SEENKEY = "p3r-seen";
        /* SENT holds the stamp of this device's last write, so a write that lands late is known as its own */
        const SENT = { s: 0, p: 0 };
        var SEEN = (() => {
          try {
            const v = JSON.parse(localStorage.getItem(SEENKEY) || "null");
            if (v && typeof v === "object") {
              if (v.sent) {
                SENT.s = +v.sent.s || 0;
                SENT.p = +v.sent.p || 0;
              }
              return { s: +v.s || 0, p: +v.p || 0 };
            }
          } catch (e) {}
          /* first open since saving changed: the stamps this device and his account last agreed on */
          const was = (k) => {
            try {
              return (
                +(JSON.parse(localStorage.getItem(k) || "null") || {}).t || 0
              );
            } catch (e) {
              return 0;
            }
          };
          return { s: was("p3r-100-base"), p: was("p3r-pt-base") };
        })();
        function keepSeen() {
          try {
            localStorage.setItem(
              SEENKEY,
              JSON.stringify({ s: SEEN.s, p: SEEN.p, sent: SENT }),
            );
            localStorage.removeItem("p3r-100-base");
            localStorage.removeItem("p3r-pt-base");
          } catch (e) {}
        }
        function seen(k, t) {
          SEEN[k] = t;
          keepSeen();
        }
        /* the account's stamp is new to this device: neither the last one agreed nor this device's own last write */
        const fromElsewhere = (k, v) => {
          const t = +v.t || 0;
          if (t === SEEN[k]) return false;
          if (t === SENT[k]) {
            seen(k, t);
            return false;
          }
          return true;
        };
        const REF = { s: null, p: null },
          OPEN = { s: false, p: false },
          OPENING = { s: false, p: false },
          UNSENT = { s: false, p: false },
          BUSY = { s: false, p: false },
          AGAIN = { s: false, p: false },
          TIMER = {},
          RETRY = {};
        var STALE = false,
          MISSED = false;
        const staleEl = document.getElementById("stale");
        function syncShow() {
          syncEl.textContent = !REF.s
            ? "Saved on this device."
            : STALE
              ? "Saved on this device. Not sent to your account, because another device saved there since."
              : !OPEN.s || !OPEN.p
                ? MISSED
                  ? "Saved on this device. Couldn't reach your account yet."
                  : "Saved on this device."
                : UNSENT.s || UNSENT.p
                  ? "Saved on this device. Not sent to your account yet."
                  : "Saved on this device and to your account.";
        }
        function showStale() {
          STALE = true;
          staleEl.hidden = false;
          document.body.classList.add("isstale");
          for (const k of ["s", "p"]) {
            clearTimeout(TIMER[k]);
            clearTimeout(RETRY[k]);
          }
          syncShow();
        }
        /* a read or write that never answers counts as a failure */
        function within(p, ms) {
          return Promise.race([
            p,
            new Promise((_, r) =>
              setTimeout(() => r(new Error("timeout")), ms || 10000),
            ),
          ]);
        }
        async function readCopy(k) {
          const g = await within(REF[k].get());
          if (g.metadata && g.metadata.fromCache) throw new Error("cache");
          return g.exists ? g.data() : null;
        }
        /* a change: send it once this copy has been read, unless another device has saved since */
        function queueSave(k) {
          UNSENT[k] = true;
          syncShow();
          if (!REF[k] || STALE) return;
          if (!OPEN[k]) {
            openTry(k);
            return;
          }
          clearTimeout(TIMER[k]);
          TIMER[k] = setTimeout(() => writeCopy(k), 800);
        }
        function retryLater(k, f) {
          clearTimeout(RETRY[k]);
          if (!STALE) RETRY[k] = setTimeout(f, 15000);
        }
        async function writeCopy(k) {
          if (!REF[k] || !OPEN[k] || STALE) return;
          if (BUSY[k]) {
            AGAIN[k] = true;
            return;
          }
          BUSY[k] = true;
          clearTimeout(TIMER[k]);
          try {
            const v = await readCopy(k);
            if (v && fromElsewhere(k, v)) {
              showStale();
              return;
            }
            /* the stamp only has to differ from the last one sent */
            if (COPY[k].now() <= SEEN[k]) COPY[k].bump(SEEN[k] + 1);
            const d = COPY[k].doc();
            SENT[k] = d.t;
            keepSeen();
            await within(REF[k].set(d));
            seen(k, d.t);
            if (COPY[k].now() === d.t) UNSENT[k] = false;
          } catch (e) {
            retryLater(k, () => writeCopy(k));
          } finally {
            BUSY[k] = false;
            syncShow();
            if (AGAIN[k]) {
              AGAIN[k] = false;
              writeCopy(k);
            }
          }
        }
        /* the first read of a copy, at open, on Refresh or after a failed try: take a copy another device saved,
   unless this device has changes it hasn't sent, which the bar then speaks for; else send what this device changed */
        async function openCopy(k) {
          const v = await readCopy(k);
          if (v && fromElsewhere(k, v)) {
            OPEN[k] = true;
            if (COPY[k].now() !== SEEN[k] && COPY[k].now() > 0) {
              showStale();
              return false;
            }
            if (COPY[k].take(v)) {
              seen(k, +v.t || 0);
              UNSENT[k] = false;
              return true;
            }
          }
          OPEN[k] = true;
          if (COPY[k].now() !== SEEN[k] && COPY[k].now() > 0) {
            UNSENT[k] = true;
            await writeCopy(k);
          }
          return false;
        }
        function repaintTaken() {
          refreshLocks();
          paint();
          if (!location.hash || tabFor(location.hash.slice(1)) === "schedule")
            jump();
        }
        async function openTry(k) {
          if (!REF[k] || OPEN[k] || OPENING[k] || STALE) return;
          OPENING[k] = true;
          try {
            if (await openCopy(k)) repaintTaken();
          } catch (e) {
            MISSED = true;
            retryLater(k, () => openTry(k));
          } finally {
            OPENING[k] = false;
            syncShow();
          }
        }
        async function loadAccount() {
          let took = false;
          for (const k of ["s", "p"]) {
            OPENING[k] = true;
            try {
              if (await openCopy(k)) took = true;
            } catch (e) {
              MISSED = true;
              retryLater(k, () => openTry(k));
            } finally {
              OPENING[k] = false;
            }
          }
          if (took) repaintTaken();
          syncShow();
        }
        /* back on this page, and every minute while it shows: one read of each
           stamp, to say if another device saved meanwhile */
        let lastLook = 0;
        async function lookAgain() {
          if (!REF.s || STALE || Date.now() - lastLook < 5000) return;
          lastLook = Date.now();
          for (const k of ["s", "p"])
            try {
              if (!OPEN[k]) {
                openTry(k);
                continue;
              }
              const v = await readCopy(k);
              if (v && fromElsewhere(k, v)) {
                showStale();
                return;
              }
              if (UNSENT[k]) writeCopy(k);
            } catch (e) {}
        }
        document.addEventListener("visibilitychange", () => {
          if (document.visibilityState === "visible") lookAgain();
          else sendNow();
        });
        window.addEventListener("focus", lookAgain);
        setInterval(() => {
          if (document.visibilityState === "visible") lookAgain();
        }, 60000);
        /* leaving the page: send what's waiting now rather than after the short pause */
        function sendNow() {
          for (const k of ["s", "p"])
            if (UNSENT[k] && OPEN[k] && !STALE) writeCopy(k);
        }
        window.addEventListener("pagehide", sendNow);
        window.addEventListener("online", () => {
          for (const k of ["s", "p"])
            if (!OPEN[k]) openTry(k);
            else if (UNSENT[k]) writeCopy(k);
        });
        document
          .getElementById("restale")
          .addEventListener("click", async () => {
            STALE = false;
            staleEl.hidden = true;
            document.body.classList.remove("isstale");
            for (const k of ["s", "p"]) {
              OPEN[k] = false;
              clearTimeout(TIMER[k]);
              clearTimeout(RETRY[k]);
            }
            for (const k of ["s", "p"])
              try {
                const v = await readCopy(k);
                if (v && COPY[k].take(v)) {
                  seen(k, +v.t || 0);
                  UNSENT[k] = false;
                }
                OPEN[k] = true;
                if (UNSENT[k]) writeCopy(k);
              } catch (e) {
                MISSED = true;
                retryLater(k, () => openTry(k));
              }
            refreshLocks();
            paint();
            syncShow();
          });
        if (window.claude && claude.use)
          Promise.all([claude.use("db"), claude.use("user")])
            .then(async ([d, u]) => {
              if (!d || !u) return;
              const id = await u.id();
              if (!id) return;
              REF.s = d.doc("data/users/" + id + "/p3r100");
              REF.p = d.doc("data/users/" + id + "/p3rpt");
              await loadAccount();
            })
            .catch(() => {});
        removeEventListener("error", showStartError);
      }
