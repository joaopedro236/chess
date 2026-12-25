
from Routers.stockFish import StockFishResponse
from Schema.stockFish import sfModel

def test_stockfish():
    moves = [
        "e2e4",
        "c7c5",
        "g1f3",
        "d7d6",
        "d2d4",
        "c5d4",
        "f3d4",
        "g8f6"
    ]

    data = sfModel(
        code=moves,
        level=10
    )

    result = StockFishResponse(data)

    print("Stockfish test")
    print("Moves:", moves)
    print("Result:", result)

    if result["Status"]:
        print("Best move:", result["best_move"])
    else:
        print("Error:", result.get("Error"))


if __name__ == "__main__":
    test_stockfish()
