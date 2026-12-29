from pathlib import Path

import yaml


class GameData:
    def __init__(self, folder):
        paths = Path(folder).glob("*.yaml")

        self.files = {path.stem: DataFile(path) for path in paths}

    def __getitem__(self, name):
        return self.files[name]

    def write(self, folder):
        Path(folder).mkdir(exist_ok=True)

        for file in self.files.values():
            file.write(folder)


class DataFile:
    def __init__(self, path):
        self.name = path.name
        self.entries = yaml.safe_load(path.read_text())

    def keep(self, is_kept):
        self.entries = [entry for entry in self.entries if is_kept(entry)]

    def write(self, folder):
        text = yaml.safe_dump(self.entries, sort_keys=False)

        Path(folder, self.name).write_text(text)
