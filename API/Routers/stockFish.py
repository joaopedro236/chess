import os
from pathlib import Path

from fastapi import APIRouter
from stockfish import Stockfish
from Schema.stockFish import sfModel

router = APIRouter()

API_DIR = Path(__file__).resolve().parents[1]


def get_stockfish_path():
    custom_path = os.getenv("STOCKFISH_PATH")

    if custom_path and Path(custom_path).is_file():
        return custom_path

    path_file = API_DIR / ".stockfish-path"

    if path_file.is_file():
        relative_path = path_file.read_text(encoding="utf-8").strip()
        engine_path = API_DIR / relative_path

        if engine_path.is_file():
            return str(engine_path)

    if os.name == "nt":
        return r"C:\Users\joaop\Desktop\Chess\API\stockfish-windows-x86-64-universal\stockfish\stockfish-windows-x86-64-universal.exe"

    raise FileNotFoundError("Stockfish Linux binary not found")


@router.post("/stockFish")
def StockFishResponse(data: sfModel):
    stockFish = None

    try:
        if not 1 <= data.level <= 20:
            return {"Status": False, "Error": "Invalid level"}

        stockFish = Stockfish(path=get_stockfish_path())
        stockFish.set_skill_level(data.level)
        stockFish.set_depth(5 if data.level < 10 else 12)
        stockFish.make_moves_from_current_position(data.code)

        move = stockFish.get_best_move_time(500)

        return {
            "Status": True,
            "best_move": move
        }

    except Exception as e:
        return {
            "Status": False,
            "Error": str(e)
        }

    finally:
        if stockFish is not None:
            stockFish.send_quit_command()