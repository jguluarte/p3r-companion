"""Assemble dist/index.html from the page template, the schedule, the
compendium and the fusion script."""
import os
import subprocess
import sys

ROOT = os.path.dirname(os.path.abspath(__file__))


def read(*path):
    with open(os.path.join(ROOT, *path), encoding='utf-8') as f:
        return f.read()


def main():
    subprocess.run([sys.executable, os.path.join(ROOT, 'tools',
                    'build_compendium.py')], check=True)
    page = read('src', 'page.html')
    parts = {
        '%%DATA%%': read('src', 'schedule.txt').rstrip('\n'),
        '%%COMP%%': read('dist', 'compendium.json').replace('</', '<\\/'),
        '/*%%FUSIONJS%%*/': read('src', 'fusion.js'),
    }
    for marker, text in parts.items():
        assert page.count(marker) == 1, marker
        page = page.replace(marker, text)
    out = os.path.join(ROOT, 'dist', 'index.html')
    with open(out, 'w', encoding='utf-8') as f:
        f.write(page)
    print(f'{os.path.relpath(out, ROOT)}: {len(page)} bytes')


if __name__ == '__main__':
    main()
