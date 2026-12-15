"""Assemble dist/index.html from the page template, the schedule, the
compendium, the Social Link, Linked Episode and social stat data, the carry
limit, the style sheet under src/ and the script esbuild bundled."""
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.abspath(__file__))
COMPONENT = re.compile(r'/\*%%(\w+\.css)%%\*/')


def read(*path):
    with open(os.path.join(ROOT, *path), encoding='utf-8') as f:
        return f.read()


def read_json(*path):
    """The file's text, escaped so it can't close the <script> it sits in."""
    return read(*path).replace('</', '<\\/')


def main():
    subprocess.run([sys.executable, os.path.join(ROOT, 'tools',
                    'build_compendium.py')], check=True)
    subprocess.run(['esbuild', 'src/js/app.js', '--bundle', '--format=iife',
                    '--outfile=dist/app.js'], cwd=ROOT, check=True)
    page = read('src', 'page.html')
    parts = {
        '%%DATA%%': read('src', 'schedule.txt').rstrip('\n'),
        '%%COMP%%': read_json('dist', 'compendium.json'),
        '%%SOCIAL_LINKS%%': read_json('data', 'social_links.json'),
        '%%SOCIAL_LINK_BONUS%%': read_json('data', 'social_link_bonus.json'),
        '%%LINKED_EPISODES%%': read_json('data', 'linked_episodes.json'),
        '%%SOCIAL_STATS%%': read_json('data', 'social_stats.json'),
        '%%CARRY_LIMIT%%': read_json('data', 'carry_limit.json'),
        '%%APP%%': read('dist', 'app.js'),
    }
    for marker, text in parts.items():
        assert page.count(marker) == 1, marker
        page = page.replace(marker, text)
    page = COMPONENT.sub(lambda marker: read('src', marker[1]), page)
    out = os.path.join(ROOT, 'dist', 'index.html')
    with open(out, 'w', encoding='utf-8') as f:
        f.write(page)
    print(f'{os.path.relpath(out, ROOT)}: {len(page)} bytes')


if __name__ == '__main__':
    main()
