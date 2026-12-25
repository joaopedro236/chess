import './bot.css'
import stockFish from '../../assets/images (1).jpg'
export default function Bot(){

    return (
        <>
        <section className="Bot">
            <header>
                <h1>Escolha o bot conforme seu level</h1>
            </header>
            {Array.from({ length: 20 }).map((_, index) => (
            <div key={index}>
                <img src={stockFish} alt="stockFish" />
                <p>Level: {index}</p>
            </div>
            ))}
            <h1>Você irá jogar de</h1>
            <button>Branca</button>
            <button>preta</button>
            <button>Começar</button>
        </section>
        </>
    )
}