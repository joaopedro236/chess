
import './board.css'
import Piece from '@chessire/pieces'
import moveSound from '../../Audios/freesound_community-ficha-de-ajedrez-34722.mp3'
import type { ComponentType } from 'react'
import stockFishRequisition from '../../Requisitions/stockFish'
import { useState, useEffect } from 'react'
import isValidMove from './isValidMove'

type PieceType = 'p' | 'r' | 'n' | 'b' | 'q' | 'k' | 'P' | 'R' | 'N' | 'B' | 'Q' | 'K' | ''

type Props = {
    level: number
    playerColor: 'white' | 'black'
}

const ChessPiece = Piece as unknown as ComponentType<{
    piece: string
    color: 'white' | 'black'
    width: number
}>

export default function Board({ level, playerColor }: Props) {
    const [selected, setSelected] = useState<number | null>(null)
    const [possibleMoves, setPossibleMoves] = useState<number[]>([])
    const [error, setError] = useState<number | null>(null)
    const [castling, setCastling] = useState<[boolean, boolean, boolean, boolean]>([true, true, true, true])
    const [turn, setTurn] = useState<'white' | 'black'>('white')
    const [moves, setMoves] = useState<string[]>([])
    const [loading, setLoading] = useState(false)
    const [promotion, setPromotion] = useState<number | null>(null)
    const [promotionColor, setPromotionColor] = useState<'white' | 'black'>('white')
    const [pendingMove, setPendingMove] = useState<{ from: number; to: number } | null>(null)
    const [board, setBoard] = useState<PieceType[]>([
        'r','n','b','q','k','b','n','r',
        'p','p','p','p','p','p','p','p',
        '','','','','','','','',
        '','','','','','','','',
        '','','','','','','','',
        '','','','','','','','',
        'P','P','P','P','P','P','P','P',
        'R','N','B','Q','K','B','N','R'
    ])

    function updateCastling(
        current: [boolean, boolean, boolean, boolean],
        piece: PieceType,
        from: number,
        to: number,
        captured: PieceType
    ): [boolean, boolean, boolean, boolean] {
        const next = [...current] as [boolean, boolean, boolean, boolean]
        const rookRights: Record<number, number> = { 63: 0, 56: 1, 7: 2, 0: 3 }

        if (piece === 'K') next[0] = next[1] = false
        if (piece === 'k') next[2] = next[3] = false
        if (piece.toLowerCase() === 'r' && from in rookRights) next[rookRights[from]] = false
        if (captured.toLowerCase() === 'r' && to in rookRights) next[rookRights[to]] = false

        return next
    }

    async function playBot(
        currentMoves: string[],
        currentBoard: PieceType[],
        currentCastling: [boolean, boolean, boolean, boolean] = castling
    ) {
        setLoading(true)

        try {
            const response = await stockFishRequisition({
                code: currentMoves,
                level
            })

            if (!response.best_move || response.best_move === '(none)') return

            const bestMove = response.best_move
            const from = bestMove.slice(0, 2)
            const to = bestMove.slice(2, 4)

            const fromIndex = (8 - Number(from[1])) * 8 + from.charCodeAt(0) - 97
            const toIndex = (8 - Number(to[1])) * 8 + to.charCodeAt(0) - 97

            const nextBoard = [...currentBoard]
            const movingPiece = nextBoard[fromIndex]

            if (!movingPiece) return

            const movingColor = movingPiece === movingPiece.toUpperCase() ? 'white' : 'black'
            const nextCastling = updateCastling(currentCastling, movingPiece, fromIndex, toIndex, currentBoard[toIndex])

            nextBoard[toIndex] = movingPiece
            nextBoard[fromIndex] = ''

            if (movingPiece.toLowerCase() === 'k' && Math.abs(toIndex - fromIndex) === 2) {
                const rookFrom = toIndex > fromIndex ? fromIndex + 3 : fromIndex - 4
                const rookTo = toIndex > fromIndex ? fromIndex + 1 : fromIndex - 1
                nextBoard[rookTo] = nextBoard[rookFrom]
                nextBoard[rookFrom] = ''
            }

            if (
                movingPiece.toLowerCase() === 'p' &&
                fromIndex % 8 !== toIndex % 8 &&
                !currentBoard[toIndex]
            ) {
                nextBoard[toIndex + (movingColor === 'white' ? 8 : -8)] = ''
            }

            if (bestMove[4]) {
                const promoted = bestMove[4].toLowerCase() as PieceType
                nextBoard[toIndex] = movingColor === 'white'
                    ? promoted.toUpperCase() as PieceType
                    : promoted
            }

            setBoard(nextBoard)
            setCastling(nextCastling)
            setMoves([...currentMoves, bestMove])
            setTurn(playerColor)
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    function promote(type: string) {
        if (!pendingMove) return

        const { from, to } = pendingMove
        const piece = (
            promotionColor === 'white'
                ? type.toUpperCase()
                : type.toLowerCase()
        ) as PieceType

        const nextBoard = [...board]
        nextBoard[from] = ''
        nextBoard[to] = piece

        const move =
            String.fromCharCode(97 + from % 8) +
            (8 - Math.floor(from / 8)) +
            String.fromCharCode(97 + to % 8) +
            (8 - Math.floor(to / 8)) +
            type

        const nextMoves = [...moves, move]

        setBoard(nextBoard)
        setMoves(nextMoves)
        setTurn(promotionColor === 'white' ? 'black' : 'white')
        setPromotion(null)
        setPendingMove(null)
        setSelected(null)
        setPossibleMoves([])

        playBot(nextMoves, nextBoard)
    }

    useEffect(() => {
        if (playerColor === 'black') {
            playBot([], board)
        }
    }, [])

    return (
        <div className="boardContainer">
            <div className="boardInitial">
                {board.map((p, i) => (
                    <div
                        key={i}
                        onClick={() => {
                            if (loading || promotion !== null || turn !== playerColor) return

                            if (selected === null) {
                                if (!p) return

                                const pieceColor = p === p.toUpperCase() ? 'white' : 'black'
                                if (pieceColor !== turn) return

                                setSelected(i)

                                const availableMoves = board
                                    .map((_, index) => index)
                                    .filter(index => isValidMove({ board, from: i, to: index, castling }))

                                setPossibleMoves(availableMoves)
                                return
                            }

                            if (p) {
                                const pieceColor = p === p.toUpperCase() ? 'white' : 'black'

                                if (pieceColor === turn) {
                                    setSelected(i)

                                    const availableMoves = board
                                        .map((_, index) => index)
                                        .filter(index => isValidMove({ board, from: i, to: index, castling }))

                                    setPossibleMoves(availableMoves)
                                    setError(null)
                                    return
                                }
                            }

                            const movingPiece = board[selected]

                            if (
                                movingPiece.toLowerCase() === 'p' &&
                                (Math.floor(i / 8) === 0 || Math.floor(i / 8) === 7)
                            ) {
                                const result = isValidMove({
                                    board,
                                    from: selected,
                                    to: i,
                                    castling
                                })

                                if (!result) {
                                    setError(i)
                                    setTimeout(() => setError(null), 300)
                                    return
                                }

                                setPromotion(i)
                                setPromotionColor(
                                    movingPiece === movingPiece.toUpperCase() ? 'white' : 'black'
                                )
                                setPendingMove({ from: selected, to: i })
                                return
                            }

                            const result = isValidMove({
                                board,
                                from: selected,
                                to: i,
                                castling
                            })

                            if (!result) {
                                setError(i)
                                setTimeout(() => setError(null), 300)
                                setSelected(null)
                                setPossibleMoves([])
                                return
                            }

                            new Audio(moveSound).play()

                            const nextBoard = [...board]
                            const piece = nextBoard[selected]
                            const fromRow = Math.floor(selected / 8)
                            const toRow = Math.floor(i / 8)
                            const nextCastling = updateCastling(castling, piece, selected, i, board[i])

                            if (
                                piece.toLowerCase() === 'k' &&
                                Math.abs(i - selected) === 2
                            ) {
                                const rookFrom = i > selected ? selected + 3 : selected - 4
                                const rookTo = i > selected ? selected + 1 : selected - 1
                                nextBoard[rookTo] = nextBoard[rookFrom]
                                nextBoard[rookFrom] = ''
                            }

                            if (
                                piece.toLowerCase() === 'p' &&
                                selected % 8 !== i % 8 &&
                                !board[i]
                            ) {
                                nextBoard[i + (piece === piece.toUpperCase() ? 8 : -8)] = ''
                            }

                            nextBoard[selected] = ''
                            nextBoard[i] = piece

                            const move =
                                String.fromCharCode(97 + selected % 8) +
                                (8 - fromRow) +
                                String.fromCharCode(97 + i % 8) +
                                (8 - toRow)

                            const nextMoves = [...moves, move]

                            setBoard(nextBoard)
                            setCastling(nextCastling)
                            setMoves(nextMoves)
                            setTurn(playerColor === 'white' ? 'black' : 'white')
                            setSelected(null)
                            setPossibleMoves([])

                            playBot(nextMoves, nextBoard, nextCastling)
                        }}
                        className={`square ${(Math.floor(i / 8) + i) % 2 === 0 ? 'dark' : 'light'} ${possibleMoves.includes(i) ? 'possible' : ''} ${error === i ? 'error' : ''}`}
                    >
                        {p && (
                            <ChessPiece
                                piece={p.toUpperCase()}
                                color={p === p.toUpperCase() ? 'white' : 'black'}
                                width={50}
                            />
                        )}
                    </div>
                ))}
            </div>

            <p>{loading ? 'Stockfish pensando...' : `Sua vez: ${turn}`}</p>

            {promotion !== null && (
                <div className="promotionOverlay">
                    <div className="promotionBox">
                        <h3>Escolha a peça</h3>

                        {['q', 'r', 'b', 'n'].map(piece => (
                            <div
                                key={piece}
                                className="promotionPiece"
                                onClick={() => promote(piece)}
                            >
                                <ChessPiece
                                    piece={piece.toUpperCase()}
                                    color={promotionColor}
                                    width={55}
                                />
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}
