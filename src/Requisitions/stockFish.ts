
interface StockfishRequest {
    code: string[]
    level: number
}

interface StockfishResponse {
    Status: boolean
    best_move?: string
    Error?: string
}

export default async function stockFishRequisition(
    payload: StockfishRequest
): Promise<StockfishResponse> {
    try {
        const response = await fetch(
            `${import.meta.env.VITE_API_URL}/stockFish`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            }
        )

        const data: StockfishResponse = await response.json()

        if (!response.ok || !data.Status) {
            throw new Error(data.Error || 'Error no stockfish')
        }

        return data

    } catch (error) {
        throw error instanceof Error
            ? new Error('Error no stockfish', { cause: error })
            : new Error(String(error))
    }
}
