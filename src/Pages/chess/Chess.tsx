import Board from "../../Components/board/board"
import './chess.css'
import Bot from "../bots/Bot"
export default function Chess(){
    return (
        <>
        <section className="Chess">
            <Board/>
        </section>
            <Bot/>
        
        </>
    )
}