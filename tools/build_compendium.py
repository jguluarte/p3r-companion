"""Build the compendium blob the page reads (dist/compendium.json).

Numbers (level, stats, affinities, skills, inheritance, heart item) come from
aqiu384's megaten-fusion-tool data (vendor/aqiu384), which matched the Samurai Gamers
and Game8 compendium on every stat and level. Where sources still disagree the
entry carries a short note in "x" and the page marks it.
"""
import json, os

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..') + os.sep
AQ = json.load(open(ROOT + 'vendor/aqiu384/demon-data.json'))
AQS = json.load(open(ROOT + 'vendor/aqiu384/skill-data.json'))
CFG = json.load(open(ROOT + 'vendor/aqiu384/comp-config.json'))
CHART = json.load(open(ROOT + 'data/chart.json'))
SPECIAL = json.load(open(ROOT + 'data/special.json'))
SKILLS = json.load(open(ROOT + 'data/skills.json'))
DLC = json.load(open(ROOT + 'data/dlc.json'))
AQSPECIAL = json.load(open(ROOT + 'vendor/aqiu384/special-recipes.json'))

ARCANA = ["Fool", "Magician", "Priestess", "Empress", "Emperor", "Hierophant", "Lovers", "Chariot",
          "Justice", "Hermit", "Fortune", "Strength", "Hanged Man", "Death", "Temperance", "Devil",
          "Tower", "Star", "Moon", "Sun", "Judgement", "Aeon"]
RACE = {'Hanged': 'Hanged Man'}
# aqiu names -> names the page shows
RENAME = {'Seiten Taisei A': 'Seiten Taisei', 'Loki A': 'Loki (DLC)'}

# Where sources disagree. Shown on the Persona and listed on the Guide tab.
AFFINITY_NOTE = ("Guides disagree on its {what}: one lists {a}, another {b}. "
                 "Shown as the fan data (aqiu384) has it; check in game.")
AFFINITY_CONFLICTS = {
    'Mother Harlot': ('Slash/Strike null', 'Slash null', 'Strike null'),
    'Qitian Dasheng': ('Strike/Pierce null', 'Strike null', 'Pierce null'),
    'Rangda': ('Slash/Strike repel', 'Slash repel', 'Strike repel'),
    'Sandalphon': ('Slash/Strike null', 'Strike null', 'Slash null'),
    'Shiisaa': ('Slash/Strike resist', 'Slash resist', 'Strike resist'),
    'Thoth': ('Slash/Strike weakness', 'Slash weak', 'Strike weak'),
}
EXTRA_NOTES = {
    'Chimera': 'One guide lists Bash as innate; the others do not. Not listed here.',
    'Loki': 'Spell Master at Lv 76 in two sources; one guide says Lv 75.',
    'Black Frost': 'Heart item: one guide spells it Black Frostbite.',
    'Seiten Taisei': ('Arcana: Game8 says Tower; Prima, Arcana Fuse and the fan data '
                      '(aqiu384) say Chariot. Fusions here use Chariot.'),
    'Messiah': ('Samurai Gamers says Messiah\'s Magic Skill Up can\'t be passed on; that '
                'looks like Magic Ability here, its last skill, which the fan data '
                '(aqiu384) lets pass on.'),
    'Daisoujou': 'The fan data (aqiu384) and the Steam fusion guide say Samsara can\'t be passed on.',
    'Mara': 'Only the fan data (aqiu384) says Maralagidyne can\'t be passed on.',
    'Shiva': 'Only the fan data (aqiu384) says Pralaya can\'t be passed on.',
}

# Unlocks not covered by the schedule's Social Link gates (those live in the page script).
REQUESTS = {  # Persona: (request number, reward item, what it asks; PowerPyx request guide)
    'King Frost': (24, 'Sugar Key', 'have a Persona at Lv 23 or higher'),
    'Nebiros': (49, 'Marionette', 'have a Persona at Lv 38 or higher'),
    'Hua Po': (77, 'Small Cheongsam', 'a daytime outing with her around Paulownia Mall'),
    'Thoth': (78, 'Book of the Ancients', 'a daytime outing with her to Iwatodai Station'),
    'Lucifer': (81, "Tyrant's Horn", 'a daytime visit to your room; it opens once you have done at least 82 requests'),
    'Masakado': (87, 'Masakados', 'have Loki at Lv 75 or higher; opens after requests #71 and #72'),
}
FLOORS = {  # Persona: (floor, item, note)
    'Mothman': (82, 'Vibrant Feather', ''),
    'Decarabia': (143, 'Pentagram Stone', ''),
    'Lilith': (193, 'Lily Petal', ''),
    'Houou': (225, 'Phoenix Tail', 'TheGamer says it needs an Elizabeth request item instead.'),
}

ELEMS = ['sla', 'str', 'pie', 'fir', 'ice', 'ele', 'win', 'lig', 'dar', 'alm']
INHERIT_ELEMS = CFG['inheritElems']

dlc_of = {}
for pack in DLC['packs']:
    for n in pack['personas']:
        dlc_of[n] = pack['id']


def show(n):
    return RENAME.get(n, n)


aq_elem = {v['a'][0]: v['a'][1] for v in AQS.values()}


def skill_row(name):
    s = SKILLS.get(name)
    if s is None:
        raise SystemExit(f'skill missing from skills.json: {name}')
    elem = aq_elem.get(name)
    return [elem, s['cost'], s['effect'], 1 if s['inheritable'] else 0]


personas = []
for aname, v in AQ.items():
    n = show(aname)
    arc = RACE.get(v['race'], v['race'])
    if arc not in ARCANA:
        raise SystemExit(f'unknown arcana {arc} for {n}')
    lvl = v['lvl']
    sk, th = [], []
    for s, l in v['skills'].items():
        if l == 5217:
            th.append(s)
        elif l < 1:
            sk.append([s, 0])          # 0 = innate, known at base level
        else:
            sk.append([s, int(l)])
    kind = 'd' if aname in dlc_of or n in dlc_of else ('s' if n in SPECIAL or aname in AQSPECIAL else 'n')
    p = {'n': n, 'a': arc, 'l': lvl, 'st': v['stats'], 'r': v['resists'], 'sk': sk,
         'inh': v['inherits'], 'k': kind}
    if th:
        p['th'] = th
    if v.get('heart'):
        p['h'] = [{'Muspell Rock': 'Múspell Rock'}.get(v['heart'], v['heart']), v.get('heartlvl')]  # Prima's spelling
    rec = SPECIAL.get(n) or AQSPECIAL.get(aname)
    if rec:
        p['rec'] = [show(x) for x in rec]
    x = []
    if n in AFFINITY_CONFLICTS:
        what, a, b = AFFINITY_CONFLICTS[n]
        x.append(AFFINITY_NOTE.format(what=what, a=a, b=b))
    if n in EXTRA_NOTES:
        x.append(EXTRA_NOTES[n])
    if n in REQUESTS:
        num, item, ask = REQUESTS[n]
        p['u'] = {'t': 'req', 'n': num, 'item': item, 'ask': ask}
    if n in FLOORS:
        f, item, note = FLOORS[n]
        p['u'] = {'t': 'floor', 'f': f, 'item': item}
        x.append('Tartarus guardian item and floor from Game Rant; the fan data and '
                 'Arcana Fuse give the same floor.' + (' ' + note if note else ''))
    if kind == 'd':
        pack = dlc_of.get(aname) or dlc_of.get(n)
        p['u'] = {'t': 'dlc', 'pack': pack}
        # the Persona page explains the unconfirmed DLC recipe
    if x:
        p['x'] = x
    personas.append(p)

personas.sort(key=lambda p: (ARCANA.index(p['a']), p['l'], p['n']))
names = {p['n'] for p in personas}
for p in personas:
    for r in p.get('rec', []):
        assert r in names, r

used = sorted({s for p in personas for s, _ in p['sk']} | {s for p in personas for s in p.get('th', [])})
skills = {s: skill_row(s) for s in used}

out = {
    'arcana': ARCANA,
    'elems': ELEMS,
    'inheritElems': INHERIT_ELEMS,
    'inheritTypes': CFG['inheritTypes'],
    'chart': [[CHART[a][b] and ARCANA.index(CHART[a][b]) if CHART[a][b] else -1 for b in ARCANA] for a in ARCANA],
    'personas': personas,
    'skills': skills,
    'packs': [{'id': p['id'], 'name': p['name'], 'personas': [show(n) for n in p['personas']]} for p in DLC['packs']],
}
os.makedirs(ROOT + 'dist', exist_ok=True)
json.dump(out, open(ROOT + 'dist/compendium.json', 'w'), separators=(',', ':'), ensure_ascii=False)
print(len(personas), 'personas,', len(skills), 'skills,',
      sum(p['k'] == 'd' for p in personas), 'DLC,', sum(p['k'] == 's' for p in personas), 'special')
