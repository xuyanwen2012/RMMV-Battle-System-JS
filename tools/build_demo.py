#!/usr/bin/env python3
"""Copy the project to a folder that can be served as the web demo.

    python3 tools/build_demo.py build/demo

The demo only uses sounds of the RPG Maker runtime packages. The other sounds and the
battle music in audio/ stay out, and the data of the copy points to replacements.
Characters that no data file names, and plugins that are switched off, stay out too.
"""
import json
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

# Sounds of the RPG Maker XP runtime package have a number in front: 089-Attack01
RUNTIME_SOUND = re.compile(r"^\d{3}-")
# Background sounds of RPG Maker MV itself
MV_BACKGROUND = re.compile(r"^(City|Darkness|Drips|Night|Quake|River|Sea|Storm\d|Wind)\.")

# The demo does not zoom, and this plugin states no terms of use.
NOT_IN_DEMO = {"MBS_MapZoom"}

# Characters that MBBS_MV loads by itself
DRAWN_BY_PLUGIN = {"Missile_LongArrow", "DROP_LongArrow", "DROP_Blood"}

SOLDIER_SOUNDS = [  # first match on the original name wins
    (r"shield|clash|metal", ["097-Attack09", "098-Attack10"]),
    (r"bow|cbow|sling|throw|gun|fire", ["062-Swing01", "063-Swing02"]),
    (r"pass|whoosh", ["064-Swing03", "065-Swing04"]),
    (r"", ["089-Attack01", "090-Attack02", "094-Attack06"]),
]
SYSTEM_SOUNDS = {0: "001-System01", 1: "002-System02", 2: "003-System03", 3: "004-System04"}


def replace_sounds(folder):
    path = folder / "data/EFS_Sound.json"
    data = json.loads(path.read_text("utf-8"))
    for entry in filter(None, data):
        name = entry["se"][0]["name"]
        sounds = next(new for old, new in SOLDIER_SOUNDS if re.search(old, name))
        entry["se"] = [{"name": s, "volume": 80, "pitch": 100} for s in sounds]
    path.write_text(json.dumps(data, ensure_ascii=False), "utf-8")

    path = folder / "data/System.json"
    data = json.loads(path.read_text("utf-8"))
    for i, sound in enumerate(data["sounds"]):
        if sound["name"] and not RUNTIME_SOUND.match(sound["name"]):
            sound["name"] = SYSTEM_SOUNDS.get(i, "006-System06")
    data["battleBgm"]["name"] = ""
    path.write_text(json.dumps(data, ensure_ascii=False), "utf-8")

    def visit(value):
        """Maps and events: silence music, replace sound effects."""
        if isinstance(value, dict):
            for key, child in value.items():
                if key == "bgm" and child.get("name"):
                    child["name"] = ""
                visit(child)
            if value.get("code") == 250:
                sound = value["parameters"][0]
                if not RUNTIME_SOUND.match(sound["name"]):
                    sound["name"] = "044-Chest01"
        elif isinstance(value, list):
            for child in value:
                visit(child)

    for path in (folder / "data").glob("Map0*.json"):
        data = json.loads(path.read_text("utf-8"))
        visit(data)
        path.write_text(json.dumps(data, ensure_ascii=False), "utf-8")


def remove_unused(folder):
    for path in (folder / "audio/bgs").iterdir():
        if not (RUNTIME_SOUND.match(path.name) or MV_BACKGROUND.match(path.name)):
            path.unlink()

    source = (folder / "js/plugins.js").read_text("utf-8")
    plugins = json.loads(source[source.index("["):source.rindex("]") + 1])
    for plugin in plugins:
        plugin["status"] = plugin["status"] and plugin["name"] not in NOT_IN_DEMO
    plugins = [plugin for plugin in plugins if plugin["status"]]
    (folder / "js/plugins.js").write_text("var $plugins = " + json.dumps(plugins, ensure_ascii=False) + ";\n", "utf-8")
    enabled = {plugin["name"] for plugin in plugins}
    for path in (folder / "js/plugins").glob("*.js"):
        if path.stem not in enabled:
            path.unlink()

    text = "".join(p.read_text("utf-8") for p in (folder / "data").glob("*.json"))
    for path in (folder / "img/characters").glob("*.png"):
        if path.stem not in DRAWN_BY_PLUGIN and f'"{path.stem}"' not in text:
            path.unlink()


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    target = Path(sys.argv[1]).resolve()
    if target.exists():
        sys.exit(f"{target} already exists")
    target.mkdir(parents=True)
    for name in ["index.html", "LICENSE", "THIRD-PARTY.md", "data", "fonts", "icon", "img", "js", "audio/bgs", "audio/me"]:
        source = ROOT / name
        if source.is_dir():
            shutil.copytree(source, target / name)
        else:
            shutil.copy2(source, target / name)
    (target / "audio/se").mkdir()
    for source in (ROOT / "audio/se").iterdir():
        if RUNTIME_SOUND.match(source.name):
            shutil.copy2(source, target / "audio/se")
    replace_sounds(target)
    remove_unused(target)


if __name__ == "__main__":
    main()
