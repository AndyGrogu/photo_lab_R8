"""Package the standalone source tree, including all offline teaching material."""

import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZIP_STORED, ZipFile


ROOT = Path(__file__).resolve().parents[1]
DIRECTORIES = (".github", "build", "desktop", "docs", "public", "scripts", "src", "tests")
CONFIG = (
    ".gitignore", ".nvmrc", ".prettierignore", ".prettierrc.json", "AGENTS.md",
    "index.html", "LICENSE", "package-lock.json", "package.json", "README.md", "README.en.md",
    "tsconfig.json", "vite.config.ts",
)
COMPRESSED = {".jpg", ".webp", ".webm", ".png"}


def included(item):
    if not item.is_file() or "__pycache__" in item.parts or item.suffix == ".pyc":
        return False
    return not item.is_relative_to(ROOT / "docs/history")


def main():
    version = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))["version"]
    output = ROOT / "release" / f"R8-Photo-Lab-v{version}-source.zip"
    output.parent.mkdir(exist_ok=True)
    files = [ROOT / name for name in CONFIG]
    for directory in DIRECTORIES:
        files.extend(item for item in (ROOT / directory).rglob("*") if included(item))
    staging = output.with_suffix(".zip.part")
    with ZipFile(staging, "w", compression=ZIP_DEFLATED, compresslevel=6) as archive:
        for item in sorted(files):
            method = ZIP_STORED if item.suffix in COMPRESSED else ZIP_DEFLATED
            archive.write(item, item.relative_to(ROOT).as_posix(), compress_type=method)
    staging.replace(output)
    print(f"{output.name} | {len(files)} files | {output.stat().st_size / 1e6:.2f} MB")

    edition = version.rsplit(".", 1)[0]
    kit = output.parent / "guides" / f"R8-Picture-Styles-v{edition}.zip"
    kit.parent.mkdir(exist_ok=True)
    styles = ROOT / "public" / "styles"
    with ZipFile(kit, "w", compression=ZIP_DEFLATED) as archive:
        for item in sorted(styles.iterdir()):
            archive.write(item, item.name)
    print(f"{kit.name} | {kit.stat().st_size / 1e6:.2f} MB")


if __name__ == "__main__":
    main()
