import './board.css'
import Piece from '@chessire/pieces';
import moveSound from '../../Audios/freesound_community-ficha-de-ajedrez-34722.mp3';
import type { ComponentType } from 'react';
import { useState } from 'react';
import isValidMove from './isValidMove';
const ChessPiece = Piece as unknown as ComponentType<{
    piece: string;
    color: 'white' | 'black';
    width: number;
}>;
export default function Board() {
    const [selected, setSelected] = useState<number | null>(null)
    const [possibleMoves, setPossibleMoves] = useState<number[]>([]);
    const [error, setError] = useState<number | null>(null);
    const [turn, setTurn] = useState<'white' | 'black'>('white');
    const [board, setBoard] = useState<string[]>([
        'r', 'n', 'b', 'q', 'k', 'b', 'n', 'r',
        'p', 'p', 'p', 'p', 'p', 'p', 'p', 'p',
        '', '', '', '', '', '', '', '',
        '', '', '', '', '', '', '', '',
        '', '', '', '', '', '', '', '',
        '', '', '', '', '', '', '', '',
        'P', 'P', 'P', 'P', 'P', 'P', 'P', 'P',
        'R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'
    ]);
    return (
        <>
            <div className="boardInitial " >
                {board.map((p, i) => (
                    <div key={i} onClick={() => {
                        if (selected === null) {
                            if (!p) return;

                            const color = p === p.toUpperCase() ? 'white' : 'black';
                            if (color !== turn) return;

                            setSelected(i);

                            const moves = board
                                .map((_, index) => index)
                                .filter(index => isValidMove({ board, from: i, to: index }) === true);

                            setPossibleMoves(moves);
                            return;
                        }

                        if (p) {
                            const color = p === p.toUpperCase() ? 'white' : 'black';

                            if (color === turn) {
                                setSelected(i);

                                const moves = board
                                    .map((_, index) => index)
                                    .filter(index => isValidMove({ board, from: i, to: index }) === true);

                                setPossibleMoves(moves);
                                setError(null);
                                return;
                            }
                        }

                        const result = isValidMove({
                            board,
                            from: selected,
                            to: i
                        });
                        if (result) {
                            const audio = new Audio(moveSound)
                            audio.play()
                        }
                        if (result === false) {
                            setError(i);
                            setTimeout(() => setError(null), 300);
                            setSelected(null);
                            setPossibleMoves([]);
                            return;
                        }

                        const nextBoard = board.map((item, idx) =>
                            idx === selected ? '' :
                                idx === i ? board[selected] : item
                        );

                        setBoard(nextBoard);
                        setTurn(turn === 'white' ? 'black' : 'white');

                        setSelected(null);
                        setPossibleMoves([]);

                        if (typeof result === 'string') {
                            setTimeout(() => alert(result), 100);
                        }
                    }} className={`square ${(Math.floor(i / 8) + i) % 2 === 0 ? 'dark' : 'light'
                        } ${possibleMoves.includes(i) ? 'possible' : ''} ${error === i ? 'error' : ''}`}>
                        {p && <ChessPiece
                            piece={p.toUpperCase()}
                            color={p === p.toUpperCase() ? 'white' : 'black'}
                            width={50}
                        />} 

                    </div>
                ))}
            </div>
        </>
    )
}


