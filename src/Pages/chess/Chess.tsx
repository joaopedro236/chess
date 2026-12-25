import Board from "../../Components/board/board"
import './chess.css'
import { useState } from 'react'
import Bot from "../bots/Bot"
export default function Chess() {
    const [game, setGame] = useState<{
        level: number;
        color: 'white' | 'black';
    } | null>(null)
    return (
        <>
            {game ? (
                <section className="Chess">

                <Board level={game.level} playerColor={game.color} />
                </section>
            ) : (
                <Bot onStart={(level, color) => setGame({ level, color })} />
            )}

        </>
    )
}