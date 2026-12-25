import './bot.css'
import stockFish from '../../assets/images (1).jpg'
import { useState } from 'react'
type Props = {
    onStart: (level: number, color: 'white' | 'black') => void
}
export default function Bot({onStart}: Props) {
    const [level, setLevel] = useState(10)
    const [color, setColor] = useState<'white' | 'black'>('white')
    return (
        <>
            <section className="Bot">
                <header>
                    <h1>Escolha o bot conforme seu level</h1>
                </header>
                {Array.from({ length: 20 }).map((_, index) => (
                    <div key={index} onClick={() => setLevel(index + 1)}>
                        <img src={stockFish} alt="stockFish" />
                        <p>Level: {index +1}</p>
                    </div>
                ))}
                <h1>Você irá jogar de</h1>
                <button onClick={() => setColor('white')}>Branca</button>
                <button onClick={() => setColor('black')}>Preta</button>
                <button onClick={() => onStart(level, color)}>Começar</button>
            </section>
        </>
    )
}