interface BoardProps {
    board: string[];
    from: number;
    to: number;
}

export default function isValidMove({ board, from, to }: BoardProps): boolean | string {
    if (
        board.length !== 64 ||
        from < 0 || from >= 64 ||
        to < 0 || to >= 64 ||
        from === to
    ) return false;

    const piece = board[from];
    const target = board[to];

    if (!piece) return false;

    const color = piece === piece.toUpperCase() ? 'white' : 'black';
    const enemy = color === 'white' ? 'black' : 'white';
    const type = piece.toLowerCase();

    if (target) {
        const targetColor = target === target.toUpperCase() ? 'white' : 'black';
        if (targetColor === color || target.toLowerCase() === 'k') return false;
    }

    const rowFrom = Math.floor(from / 8);
    const colFrom = from % 8;
    const rowTo = Math.floor(to / 8);
    const colTo = to % 8;

    const rowDiff = rowTo - rowFrom;
    const colDiff = colTo - colFrom;
    const absRow = Math.abs(rowDiff);
    const absCol = Math.abs(colDiff);

    const direction = color === 'white' ? -1 : 1;

    if (type === 'p') {
        const startRow = color === 'white' ? 6 : 1;

        if (colDiff === 0 && !target) {
            if (rowDiff !== direction) {
                if (
                    rowFrom !== startRow ||
                    rowDiff !== direction * 2 ||
                    board[from + direction * 8]
                ) return false;
            }
        } else if (
            absCol !== 1 ||
            rowDiff !== direction ||
            !target
        ) return false;

    } else if (type === 'n') {
        if (!(
            (absRow === 2 && absCol === 1) ||
            (absRow === 1 && absCol === 2)
        )) return false;

    } else if (type === 'k') {
        if (absRow > 1 || absCol > 1) return false;

    } else {
        if (type === 'r' && rowDiff !== 0 && colDiff !== 0) return false;
        if (type === 'b' && absRow !== absCol) return false;

        if (
            type === 'q' &&
            rowDiff !== 0 &&
            colDiff !== 0 &&
            absRow !== absCol
        ) return false;

        if (!['r', 'b', 'q'].includes(type)) return false;

        const stepRow = Math.sign(rowDiff);
        const stepCol = Math.sign(colDiff);

        let row = rowFrom + stepRow;
        let col = colFrom + stepCol;

        while (row !== rowTo || col !== colTo) {
            if (board[row * 8 + col]) return false;
            row += stepRow;
            col += stepCol;
        }
    }

    const nextBoard = [...board];
    nextBoard[from] = '';
    nextBoard[to] = piece;

    const king = color === 'white' ? 'K' : 'k';
    const kingPosition = nextBoard.indexOf(king);

    if (kingPosition === -1) return false;

    function isAttacked(square: number, byColor: string, currentBoard: string[]) {
        const kr = Math.floor(square / 8);
        const kc = square % 8;

        for (let i = 0; i < 64; i++) {
            const p = currentBoard[i];
            if (!p) continue;

            const c = p === p.toUpperCase() ? 'white' : 'black';
            if (c !== byColor) continue;

            const t = p.toLowerCase();
            const r = Math.floor(i / 8);
            const col = i % 8;
            const rd = kr - r;
            const cd = kc - col;
            const ar = Math.abs(rd);
            const ac = Math.abs(cd);

            if (t === 'p' && rd === (byColor === 'white' ? -1 : 1) && ac === 1) return true;
            if (t === 'n' && ((ar === 2 && ac === 1) || (ar === 1 && ac === 2))) return true;
            if (t === 'k' && ar <= 1 && ac <= 1) return true;

            let valid = false;

            if (t === 'r' || t === 'q') {
                valid = rd === 0 || cd === 0;
            }

            if (t === 'b' || t === 'q') {
                valid = valid || (ar === ac && ar !== 0);
            }

            if (valid) {
                const sr = Math.sign(rd);
                const sc = Math.sign(cd);
                let rr = r + sr;
                let cc = col + sc;

                while (rr !== kr || cc !== kc) {
                    if (currentBoard[rr * 8 + cc]) {
                        valid = false;
                        break;
                    }
                    rr += sr;
                    cc += sc;
                }

                if (valid) return true;
            }
        }

        return false;
    }

    if (isAttacked(kingPosition, enemy, nextBoard)) return false;

    function hasLegalMove(currentBoard: string[], currentColor: string): boolean {
        for (let i = 0; i < 64; i++) {
            const p = currentBoard[i];
            if (!p) continue;

            const c = p === p.toUpperCase() ? 'white' : 'black';
            if (c !== currentColor) continue;

            for (let j = 0; j < 64; j++) {
                if (i === j) continue;

                const targetPiece = currentBoard[j];

                if (targetPiece) {
                    const targetColor = targetPiece === targetPiece.toUpperCase() ? 'white' : 'black';
                    if (targetColor === currentColor || targetPiece.toLowerCase() === 'k') continue;
                }

                const r1 = Math.floor(i / 8);
                const c1 = i % 8;
                const r2 = Math.floor(j / 8);
                const c2 = j % 8;
                const rd = r2 - r1;
                const cd = c2 - c1;
                const ar = Math.abs(rd);
                const ac = Math.abs(cd);
                const t = p.toLowerCase();
                let valid = false;

                if (t === 'p') {
                    const dir = currentColor === 'white' ? -1 : 1;
                    const start = currentColor === 'white' ? 6 : 1;

                    valid =
                        (!cd && !targetPiece && (rd === dir ||
                        (r1 === start && rd === dir * 2 && !currentBoard[i + dir * 8]))) ||
                        (ac === 1 && rd === dir && !!targetPiece);
                } else if (t === 'n') {
                    valid = (ar === 2 && ac === 1) || (ar === 1 && ac === 2);
                } else if (t === 'k') {
                    valid = ar <= 1 && ac <= 1;
                } else if (t === 'r') {
                    valid = rd === 0 || cd === 0;
                } else if (t === 'b') {
                    valid = ar === ac && ar !== 0;
                } else if (t === 'q') {
                    valid = rd === 0 || cd === 0 || (ar === ac && ar !== 0);
                }

                if (!valid) continue;

                if (['r', 'b', 'q'].includes(t)) {
                    const sr = Math.sign(rd);
                    const sc = Math.sign(cd);
                    let rr = r1 + sr;
                    let cc = c1 + sc;
                    let blocked = false;

                    while (rr !== r2 || cc !== c2) {
                        if (currentBoard[rr * 8 + cc]) {
                            blocked = true;
                            break;
                        }
                        rr += sr;
                        cc += sc;
                    }

                    if (blocked) continue;
                }

                const simulated = [...currentBoard];
                simulated[i] = '';
                simulated[j] = p;

                const kingPiece = currentColor === 'white' ? 'K' : 'k';
                const kp = simulated.indexOf(kingPiece);

                if (kp !== -1 && !isAttacked(kp, currentColor === 'white' ? 'black' : 'white', simulated)) {
                    
                    return true;
                }
            }
        }

        return false;
    }

    if (!hasLegalMove(nextBoard, enemy)) {
        return `wins ${color}`;
    }

    return true;
}