"""Write three small fictional export fixtures for the interactive check."""
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

folder = Path(__file__).resolve().parent.parent / "examples"
folder.mkdir()
artwork = b"Saturday at noon. Admits two.\n"
(folder / "artwork.txt").write_bytes(artwork)
samples = {
    "before": ("", "Print shop", "original.txt"),
    "after": ("shop-main/", "Print shop", "original.txt"),
    "changed": ("shop-later/", "Print shop PD-715", "renamed.txt"),
}
for label, (root, title, name) in samples.items():
    with ZipFile(folder / f"{label}.zip", "x", compression=ZIP_DEFLATED) as archive:
        archive.writestr(root + "package.json", b'{"name":"print-shop"}')
        archive.writestr(root + "src/title.txt", title.encode())
        archive.writestr(root + "assets/" + name, artwork)
