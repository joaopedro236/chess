import './board.css'
import Piece from '@chessire/pieces';
import moveSound from '../../Audios/freesound_community-ficha-de-ajedrez-34722.mp3';
import type { ComponentType } from 'react';
import stockFishRequisition from '../../Requisitions/stockFish';
import { useState, useEffect } from 'react';
import isValidMove from './isValidMove';
type Props = {
    level: number;
    playerColor: 'white' | 'black';
}
const ChessPiece = Piece as unknown as ComponentType<{
    piece: string;
    color: 'white' | 'black';
    width: number;
}>;
export default function Board({ level, playerColor }: Props) {
    const [selected, setSelected] = useState<number | null>(null)
    const [possibleMoves, setPossibleMoves] = useState<number[]>([]);
    const [error, setError] = useState<number | null>(null);
    const [turn, setTurn] = useState<'white' | 'black'>('white');
    const [moves, setMoves] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);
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
    async function playBot(currentMoves: string[], currentBoard: string[]) {
        setLoading(true);

        try {
            const response = await stockFishRequisition({
                code: currentMoves,
                level
            });

            if (!response.best_move) return;

            const from = response.best_move.slice(0, 2);
            const to = response.best_move.slice(2, 4);

            const fromIndex = (8 - Number(from[1])) * 8 + from.charCodeAt(0) - 97;
            const toIndex = (8 - Number(to[1])) * 8 + to.charCodeAt(0) - 97;

            const nextBoard = [...currentBoard];
            nextBoard[toIndex] = nextBoard[fromIndex];
            nextBoard[fromIndex] = '';

            setBoard(nextBoard);
            setMoves(currentMoves.concat(response.best_move));
            setTurn(playerColor);

        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }
    useEffect(() => {
        if (playerColor === 'black') {
            playBot([], board);
        }
    }, []);
    return (
        <>
        <div className="boardContainer">
            <div className="boardInitial " >
                {board.map((p, i) => (
                    <div key={i} onClick={() => {
                        if (loading || turn !== playerColor) return;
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
                        const move =
                            String.fromCharCode(97 + selected % 8) +
                            (8 - Math.floor(selected / 8)) +
                            String.fromCharCode(97 + i % 8) +
                            (8 - Math.floor(i / 8));

                        const nextMoves = [...moves, move];

                        setBoard(nextBoard);
                        setMoves(nextMoves);
                        setTurn(playerColor === 'white' ? 'black' : 'white');

                        setSelected(null);
                        setPossibleMoves([]);

                        if (typeof result === 'string') {
                            setTimeout(() => alert(result), 100);
                            return;
                        }

                        playBot(nextMoves, nextBoard);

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
            <p>{loading ? 'Stockfish pensando...' : `Sua vez: ${turn}`}</p>
            </div>
        </>
    )
}


