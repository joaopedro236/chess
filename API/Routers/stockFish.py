from fastapi import APIRouter
from Schema.stockFish import sfModel
from stockfish import Stockfish

router = APIRouter()


@router.post("/stockFish")
def StockFishResponse(data: sfModel):
    stockFish = None
    try:
        if not (1 <= data.level <= 20):
            return {"Status": False}
        stockFish = Stockfish(
            path=r"C:\Users\joaop\Desktop\Chess\API\stockfish-windows-x86-64-universal\stockfish\stockfish-windows-x86-64-universal.exe"
        )
        stockFish.set_skill_level(data.level)
        stockFish.set_depth(5 if data.level < 10 else 12)
        stockFish.make_moves_from_current_position(data.code)
        move = stockFish.get_best_move_time(500)
        return {"Status": True, "best_move": move}
    except Exception as e:
        return {"Status": False, "Error": str(e)}
    finally:
        if stockFish is not None:
            stockFish.send_quit_command()
