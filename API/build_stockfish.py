
import shutil
import tarfile
import tempfile
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent
URL = "https://github.com/official-stockfish/Stockfish/releases/download/sf_19/stockfish-linux-x86-64-universal.tar.gz"

old_windows = ROOT / "stockfish-windows-x86-64-universal"
if old_windows.exists():
    shutil.rmtree(old_windows)

output = ROOT / "stockfish-engine"
if output.exists():
    shutil.rmtree(output)

output.mkdir()

with tempfile.TemporaryDirectory() as temp:
    temp = Path(temp)
    archive_path = temp / "stockfish.tar.gz"
    extracted = temp / "extracted"
    extracted.mkdir()

    urllib.request.urlretrieve(URL, archive_path)

    with tarfile.open(archive_path, "r:gz") as archive:
        archive.extractall(extracted, filter="data")

    binaries = []

    for file in extracted.rglob("*"):
        if file.is_file():
            with file.open("rb") as f:
                if f.read(4) == b"\x7fELF":
                    binaries.append(file)

    if not binaries:
        raise RuntimeError("Stockfish Linux binary not found")

    engine = max(binaries, key=lambda p: p.stat().st_size)
    target = output / "stockfish"

    shutil.copy2(engine, target)
    target.chmod(target.stat().st_mode | 0o111)

    for network in extracted.rglob("*.nnue"):
        shutil.copy2(network, output / network.name)

(ROOT / ".stockfish-path").write_text(
    "stockfish-engine/stockfish",
    encoding="utf-8"
)

print("Stockfish size:", sum(f.stat().st_size for f in output.iterdir()) // 1024 // 1024, "MB")
