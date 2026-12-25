import shutil
import tarfile
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent
ARCHIVE = ROOT / "stockfish.tar.gz"
ENGINE_DIR = ROOT / "stockfish-engine"

URL = "https://github.com/official-stockfish/Stockfish/releases/latest/download/stockfish-linux-x86-64-universal.tar.gz"

if ENGINE_DIR.exists():
    shutil.rmtree(ENGINE_DIR)

ENGINE_DIR.mkdir()

with urllib.request.urlopen(URL, timeout=120) as response:
    with ARCHIVE.open("wb") as file:
        shutil.copyfileobj(response, file)

with tarfile.open(ARCHIVE, "r:gz") as archive:
    archive.extractall(ENGINE_DIR, filter="data")

ARCHIVE.unlink()

binaries = []

for file in ENGINE_DIR.rglob("*"):
    if file.is_file():
        with file.open("rb") as f:
            if f.read(4) == b"\x7fELF":
                binaries.append(file)

if not binaries:
    raise RuntimeError("Stockfish Linux binary not found")

engine = max(binaries, key=lambda p: p.stat().st_size)
engine.chmod(engine.stat().st_mode | 0o111)

(ROOT / ".stockfish-path").write_text(
    engine.relative_to(ROOT).as_posix()
)