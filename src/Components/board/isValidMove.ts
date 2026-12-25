
type Color = 'white' | 'black'
type Piece = 'p' | 'r' | 'n' | 'b' | 'q' | 'k' | 'P' | 'R' | 'N' | 'B' | 'Q' | 'K' | ''
type State = {
    board: Piece[]
    turn: Color
    castling: [boolean, boolean, boolean, boolean]
    enPassant: number | null
    halfMove: number
    history: string[]
}

const color = (p: Piece): Color | null =>
    !p ? null : p === p.toUpperCase() ? 'white' : 'black'

const enemy = (c: Color): Color =>
    c === 'white' ? 'black' : 'white'

const inside = (r: number, c: number) =>
    r >= 0 && r < 8 && c >= 0 && c < 8

function attacked(board: Piece[], sq: number, by: Color): boolean {
    const r = Math.floor(sq / 8)
    const c = sq % 8
    const pr = r + (by === 'white' ? 1 : -1)

    for (const dc of [-1, 1]) {
        if (inside(pr, c + dc)) {
            const p = board[pr * 8 + c + dc]
            if (p.toLowerCase() === 'p' && color(p) === by) return true
        }
    }

    for (const [dr, dc] of [
        [-2, -1], [-2, 1], [-1, -2], [-1, 2],
        [1, -2], [1, 2], [2, -1], [2, 1]
    ]) {
        const nr = r + dr
        const nc = c + dc
        if (inside(nr, nc)) {
            const p = board[nr * 8 + nc]
            if (p.toLowerCase() === 'n' && color(p) === by) return true
        }
    }

    const dirs = [
        [-1, 0], [1, 0], [0, -1], [0, 1],
        [-1, -1], [-1, 1], [1, -1], [1, 1]
    ]

    for (let i = 0; i < 8; i++) {
        const [dr, dc] = dirs[i]

        for (let d = 1; d < 8; d++) {
            const nr = r + dr * d
            const nc = c + dc * d
            if (!inside(nr, nc)) break

            const p = board[nr * 8 + nc]
            if (!p) continue

            if (color(p) === by) {
                const t = p.toLowerCase()
                if (
                    (d === 1 && t === 'k') ||
                    (i < 4 && t === 'r') ||
                    (i >= 4 && t === 'b') ||
                    t === 'q'
                ) return true
            }
            break
        }
    }

    return false
}

function inCheck(board: Piece[], side: Color): boolean {
    const king = board.findIndex(
        p => p.toLowerCase() === 'k' && color(p) === side
    )
    return king < 0 || attacked(board, king, enemy(side))
}

function move(state: State, from: number, to: number, promotion: Piece = 'q') {
    const b = [...state.board]
    const p = b[from]
    const target = b[to]
    const side = state.turn

    if (!p || color(p) !== side || color(target) === side || from === to) return null

    const t = p.toLowerCase()
    const fr = Math.floor(from / 8)
    const fc = from % 8
    const tr = Math.floor(to / 8)
    const tc = to % 8
    const dr = tr - fr
    const dc = tc - fc
    let special = ''

    if (t === 'p') {
        const dir = side === 'white' ? -1 : 1
        const start = side === 'white' ? 6 : 1
        const last = side === 'white' ? 0 : 7

        if (dc === 0 && dr === dir && !target) {
        } else if (dc === 0 && dr === dir * 2 && fr === start && !target && !b[from + dir * 8]) {
        } else if (Math.abs(dc) === 1 && dr === dir && target && color(target) === enemy(side)) {
        } else if (Math.abs(dc) === 1 && dr === dir && to === state.enPassant) {
            const captured = to - dir * 8
            if (b[captured].toLowerCase() !== 'p' || color(b[captured]) !== enemy(side)) return null
            b[captured] = ''
            special = 'en-passant'
        } else return null

        if (tr === last) {
            if (!['q', 'r', 'b', 'n'].includes(promotion.toLowerCase())) return null
            const promoted = promotion.toLowerCase()
            b[to] = side === 'white' ? promoted.toUpperCase() as Piece : promoted as Piece
            special = 'promotion'
        } else if (promotion.toLowerCase() !== 'q') return null
    } else if (t === 'n') {
        if (!((Math.abs(dr) === 2 && Math.abs(dc) === 1) || (Math.abs(dr) === 1 && Math.abs(dc) === 2))) return null
    } else if (t === 'b' || t === 'r' || t === 'q') {
        const diagonal = Math.abs(dr) === Math.abs(dc)
        const straight = dr === 0 || dc === 0

        if ((t === 'b' && !diagonal) || (t === 'r' && !straight) || (t === 'q' && !diagonal && !straight)) return null

        const sr = Math.sign(dr)
        const sc = Math.sign(dc)

        for (let r = fr + sr, c = fc + sc; r !== tr || c !== tc; r += sr, c += sc) {
            if (b[r * 8 + c]) return null
        }
    } else if (t === 'k') {
        if (Math.max(Math.abs(dr), Math.abs(dc)) === 1) {
        } else if (dr === 0 && Math.abs(dc) === 2) {
            const home = side === 'white' ? 60 : 4
            const kingSide = dc === 2
            const rookFrom = side === 'white' ? kingSide ? 63 : 56 : kingSide ? 7 : 0
            const right = side === 'white' ? state.castling[kingSide ? 0 : 1] : state.castling[kingSide ? 2 : 3]
            const rookTo = kingSide ? from + 1 : from - 1

            if (from !== home || !right || b[rookFrom].toLowerCase() !== 'r' || color(b[rookFrom]) !== side) return null

            const squares = kingSide ? [from + 1, from + 2] : [from - 1, from - 2, from - 3]
            if (squares.some(s => b[s])) return null
            if (attacked(b, from, enemy(side)) || attacked(b, from + Math.sign(dc), enemy(side)) || attacked(b, to, enemy(side))) return null

            b[rookTo] = b[rookFrom]
            b[rookFrom] = ''
            special = 'castle'
        } else return null
    }

    b[from] = ''
    if (special !== 'promotion') b[to] = p
    if (inCheck(b, side)) return null

    const rights = [...state.castling] as State['castling']

    if (t === 'k') {
        if (side === 'white') rights[0] = rights[1] = false
        else rights[2] = rights[3] = false
    }

    const rookRights: Record<number, number> = { 63: 0, 56: 1, 7: 2, 0: 3 }
    if (t === 'r' && from in rookRights) rights[rookRights[from]] = false
    if (target.toLowerCase() === 'r' && to in rookRights) rights[rookRights[to]] = false

    const next: State = {
        board: b,
        turn: enemy(side),
        castling: rights,
        enPassant: t === 'p' && Math.abs(to - from) === 16 ? (from + to) / 2 : null,
        halfMove: t === 'p' || target || special === 'en-passant' ? 0 : state.halfMove + 1,
        history: [...state.history]
    }

    const key = `${b.join('')}:${next.turn}:${rights.join('')}:${next.enPassant ?? '-'}`
    next.history.push(key)

    const legal = hasLegalMove(next)
    const check = inCheck(b, next.turn)

    if (!legal) return {
        state: next,
        status: check ? 'checkmate' : 'draw',
        reason: check ? 'checkmate' : 'stalemate'
    }

    if (next.history.filter(x => x === key).length >= 3) {
        return { state: next, status: 'draw', reason: 'threefold-repetition' }
    }

    if (next.halfMove >= 100) {
        return { state: next, status: 'draw', reason: 'fifty-move-rule' }
    }

    if (insufficient(b)) {
        return { state: next, status: 'draw', reason: 'insufficient-material' }
    }

    return { state: next, special, status: check ? 'check' : undefined }
}

function hasLegalMove(state: State): boolean {
    for (let from = 0; from < 64; from++) {
        if (color(state.board[from]) !== state.turn) continue

        for (let to = 0; to < 64; to++) {
            const result = moveCandidate(state, from, to)
            if (result && !inCheck(result, state.turn)) return true
        }
    }
    return false
}

function moveCandidate(state: State, from: number, to: number): Piece[] | null {
    const b = [...state.board]
    const p = b[from]
    if (!p || color(p) !== state.turn || color(b[to]) === state.turn) return null

    const t = p.toLowerCase()
    const fr = Math.floor(from / 8)
    const fc = from % 8
    const tr = Math.floor(to / 8)
    const tc = to % 8
    const dr = tr - fr
    const dc = tc - fc

    if (t === 'p') {
        const dir = state.turn === 'white' ? -1 : 1
        const start = state.turn === 'white' ? 6 : 1

        if (dc === 0 && dr === dir && !b[to]) {
        } else if (dc === 0 && dr === dir * 2 && fr === start && !b[to] && !b[from + dir * 8]) {
        } else if (Math.abs(dc) === 1 && dr === dir && color(b[to]) === enemy(state.turn)) {
        } else if (Math.abs(dc) === 1 && dr === dir && to === state.enPassant) {
            b[to - dir * 8] = ''
        } else return null
    } else if (t === 'n') {
        if (!((Math.abs(dr) === 2 && Math.abs(dc) === 1) || (Math.abs(dr) === 1 && Math.abs(dc) === 2))) return null
    } else if (t === 'k') {
        if (Math.max(Math.abs(dr), Math.abs(dc)) > 1) return null
    } else {
        const diagonal = Math.abs(dr) === Math.abs(dc)
        const straight = dr === 0 || dc === 0
        if ((t === 'b' && !diagonal) || (t === 'r' && !straight) || (t === 'q' && !diagonal && !straight)) return null

        const sr = Math.sign(dr)
        const sc = Math.sign(dc)
        for (let r = fr + sr, c = fc + sc; r !== tr || c !== tc; r += sr, c += sc) {
            if (b[r * 8 + c]) return null
        }
    }

    b[from] = ''
    b[to] = tr === 0 || tr === 7 && t === 'p'
        ? state.turn === 'white' ? 'Q' : 'q'
        : p

    return b
}

function insufficient(board: Piece[]): boolean {
    const pieces = board.filter(Boolean)
    const other = pieces.filter(p => p.toLowerCase() !== 'k')

    if (!other.length) return true
    if (other.length === 1 && ['b', 'n'].includes(other[0].toLowerCase())) return true

    if (other.every(p => p.toLowerCase() === 'b')) {
        const colors = board
            .map((p, i) => p.toLowerCase() === 'b' ? (Math.floor(i / 8) + i % 8) % 2 : null)
            .filter(x => x !== null)

        return colors.every(x => x === colors[0])
    }

    return false
}

export default function isValidMove({
    board,
    from,
    to,
    castling
}: {
    board: Piece[]
    from: number
    to: number
    castling: [boolean, boolean, boolean, boolean]
}) {
    const white = board.some(p => p === 'K' || p === 'P' || p === 'R' || p === 'N' || p === 'B' || p === 'Q')
    const state: State = {
        board,
        turn: white ? 'white' : 'black',
        castling,
        enPassant: null,
        halfMove: 0,
        history: []
    }

    const result = move(state, from, to)
    if (!result) return false
    return true
}
